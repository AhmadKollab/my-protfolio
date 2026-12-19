import {
  DestroyRef,
  Directive,
  EmbeddedViewRef,
  InjectionToken,
  Injector,
  TemplateRef,
  ViewContainerRef,
  effect,
  inject,
  input,
  output,
  untracked,
} from '@angular/core';

export interface PresenceMember {
  /** Runs the exit animation and calls `done` once. Returns false when there is nothing to run. */
  leave(done: () => void): boolean;
  /** Cancels an exit that is still running. */
  reenter(): void;
}

export class PresenceContext {
  readonly members = new Set<PresenceMember>();
  constructor(readonly skipInitial: boolean) {}
}

export const PRESENCE = new InjectionToken<PresenceContext>('PRESENCE');

interface Entry<C> {
  context: PresenceContext;
  view: EmbeddedViewRef<C>;
  run: number;
}

function create<C extends object>(
  container: ViewContainerRef,
  template: TemplateRef<C>,
  parent: Injector,
  value: C,
  skipInitial: boolean,
): Entry<C> {
  const context = new PresenceContext(skipInitial);
  const injector = Injector.create({ providers: [{ provide: PRESENCE, useValue: context }], parent });
  return { context, view: container.createEmbeddedView(template, value, { injector }), run: 0 };
}

function exit<C>(entry: Entry<C>, finished: () => void): void {
  const run = ++entry.run;
  let pending = 1;
  const done = () => {
    if (run === entry.run && --pending === 0) {
      entry.view.destroy();
      finished();
    }
  };
  for (const member of entry.context.members) {
    pending++;
    if (!member.leave(done)) pending--;
  }
  done();
}

/** `AnimatePresence` around a conditional child: keeps the view until its exit animations finish. */
@Directive({ selector: '[presence]' })
export class PresenceDirective {
  readonly presence = input.required<unknown>();
  readonly presenceInitial = input(true);

  private readonly container = inject(ViewContainerRef);
  private readonly template = inject<TemplateRef<object>>(TemplateRef);
  private readonly injector = inject(Injector);
  private entry: Entry<object> | null = null;
  private leaving = false;
  private first = true;

  constructor() {
    effect(() => {
      const show = !!this.presence();
      untracked(() => this.sync(show));
      this.first = false;
    });
  }

  private sync(show: boolean): void {
    if (show && !this.entry) {
      const skip = this.first && !this.presenceInitial();
      this.entry = create(this.container, this.template, this.injector, {}, skip);
      this.entry.view.markForCheck();
    } else if (show && this.entry && this.leaving) {
      this.leaving = false;
      this.entry.run++;
      this.entry.context.members.forEach((member) => member.reenter());
    } else if (!show && this.entry && !this.leaving) {
      this.leaving = true;
      exit(this.entry, () => {
        this.entry = null;
        this.leaving = false;
      });
    }
  }
}

/** `AnimatePresence` around one keyed child: the old view exits while the new one enters. */
@Directive({ selector: '[presenceKey]' })
export class PresenceKeyDirective<K> {
  readonly presenceKey = input.required<K>();
  readonly presenceKeyExited = output<void>();

  private readonly container = inject(ViewContainerRef);
  private readonly template = inject<TemplateRef<{ $implicit: K }>>(TemplateRef);
  private readonly injector = inject(Injector);
  private current: Entry<{ $implicit: K }> | null = null;

  constructor() {
    let first = true;
    let alive = true;
    inject(DestroyRef).onDestroy(() => (alive = false));
    effect(() => {
      const key = this.presenceKey();
      untracked(() => {
        const old = this.current;
        if (old) exit(old, () => alive && this.presenceKeyExited.emit());
        this.current = create(this.container, this.template, this.injector, { $implicit: key }, first);
        this.current.view.markForCheck();
      });
      first = false;
    });
  }

  static ngTemplateContextGuard<K>(
    _: PresenceKeyDirective<K>,
    context: unknown,
  ): context is { $implicit: K } {
    return true;
  }
}
