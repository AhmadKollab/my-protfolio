import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  computed,
  inject,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FileText, Terminal, Zap } from 'lucide';
import { DitherVeilComponent } from '@/effects/dither-veil.component';
import { KickerScrambleTextComponent } from '@/effects/kicker-scramble-text.component';
import { TechTextComponent, type TextBounds } from '@/effects/tech-text.component';
import { IconDirective } from '@/shared/icon.directive';
import { whenIdle } from '@/shared/idle';
import { viewport } from '@/shared/media';
import { ACCENT } from '@/shared/theme';
import { MotionDirective } from '@/shared/motion.directive';
import { BodyPortalDirective } from '@/shared/portal.directive';
import { AVATAR_DIRECTIONS, avatarDirection, avatarFrame } from './avatar-direction';

/** Height of the face inside the figure's box. */
const HEAD_Y = 0.4;

const hasFinePointer = () => window.matchMedia('(hover: hover) and (pointer: fine)').matches;

@Component({
  selector: 'app-profile-page',
  imports: [
    BodyPortalDirective,
    DitherVeilComponent,
    IconDirective,
    KickerScrambleTextComponent,
    MotionDirective,
    TechTextComponent,
  ],
  templateUrl: './profile-page.component.html',
  host: { class: 'contents' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfilePageComponent {
  readonly isDockVisible = input(false);
  readonly isExiting = input(false);
  readonly exploreProjects = output<void>();
  readonly askAhmad = output<void>();
  readonly viewCv = output<DOMRect>();

  private readonly figure = viewChild<ElementRef<HTMLElement>>('figure');

  protected readonly accent = ACCENT;
  protected readonly icons = { FileText, Terminal, Zap };
  protected readonly isMobile = viewport(() => window.innerWidth < 1024 || !hasFinePointer());
  protected readonly isAvatarLoaded = signal(false);
  protected readonly nameBounds = signal<{ left: number; right: number } | null>(null);
  private readonly direction = signal('center');
  protected readonly activeAvatarSrc = computed(() =>
    avatarFrame(this.isMobile() ? 'center' : this.direction()),
  );

  constructor() {
    const destroyRef = inject(DestroyRef);
    this.loadFrames(destroyRef);
    if (!this.isMobile()) this.trackPointer(destroyRef);
  }

  protected openCv(event: MouseEvent): void {
    this.viewCv.emit((event.currentTarget as HTMLElement).getBoundingClientRect());
  }

  protected onNameLayout(bounds: TextBounds): void {
    const previous = this.nameBounds();
    if (
      previous &&
      Math.abs(previous.left - bounds.left) < 1 &&
      Math.abs(previous.right - bounds.right) < 1
    ) {
      return;
    }
    this.nameBounds.set({ left: Math.round(bounds.left), right: Math.round(bounds.right) });
  }

  private loadFrames(destroyRef: DestroyRef): void {
    const center = new Image();
    center.src = avatarFrame('center');
    if (center.complete) this.isAvatarLoaded.set(true);
    else center.onload = () => this.isAvatarLoaded.set(true);

    if (this.isMobile()) return;
    // The other frames wait until the entrance animation is over.
    const cancel = whenIdle(() => {
      for (const direction of AVATAR_DIRECTIONS) new Image().src = avatarFrame(direction);
    }, 2500);
    destroyRef.onDestroy(cancel);
  }

  private trackPointer(destroyRef: DestroyRef): void {
    let pointer: { x: number; y: number } | null = null;
    const aim = () => {
      const box = this.figure()?.nativeElement.getBoundingClientRect();
      if (!box || !pointer) return;
      this.direction.set(
        avatarDirection(pointer.x - box.left - box.width / 2, pointer.y - box.top - box.height * HEAD_Y),
      );
    };
    const onMove = (event: PointerEvent) => {
      pointer = { x: event.clientX, y: event.clientY };
      aim();
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', aim, { passive: true });
    destroyRef.onDestroy(() => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', aim);
    });
  }
}
