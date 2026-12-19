import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Footer line: at the end of a page, or in the corner of the one that never scrolls. */
@Component({
  selector: 'app-site-footer',
  template: `
    <p
      class="text-[10px] font-mono tracking-wide text-tier-3 pointer-events-auto"
      [class]="
        corner()
          ? 'fixed z-20 bottom-[62px] sm:bottom-[74px] inset-x-0 text-center lg:inset-x-auto lg:right-5 lg:bottom-2 lg:text-right'
          : 'relative z-10 pt-6 pb-2 text-center lg:text-right'
      "
    >
      Built from Gaza.
    </p>
  `,
  host: { class: 'block pointer-events-none' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class SiteFooterComponent {
  readonly corner = input(false);
}
