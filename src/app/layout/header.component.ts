import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { Mail } from 'lucide';
import { scramble } from '@/effects/scramble';
import { IconDirective } from '@/shared/icon.directive';
import { MotionDirective } from '@/shared/motion.directive';
import { EMAIL, TIME_ZONE } from '@/data/site';
import type { Tab } from './tabs';

const TITLES: Record<Tab, string> = {
  profile: 'Home',
  projects: 'Projects',
  experience: 'Experience',
  contact: 'Contact',
};
const GAZA_TIME = new Intl.DateTimeFormat('en-GB', {
  timeZone: TIME_ZONE,
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
  hour: '2-digit',
  minute: '2-digit',
});
const GLYPHS = '@#$%^&*()0123456789!<>-_/[]{}*^?#';

@Component({
  selector: 'app-header',
  imports: [IconDirective, MotionDirective],
  templateUrl: './header.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent {
  readonly activeTab = input.required<Tab>();

  protected readonly icons = { Mail };
  protected readonly mailto = `mailto:${EMAIL}`;
  private readonly time = signal(new Date());
  /** The local time in Gaza, whatever the visitor's time zone is. */
  protected readonly clock = computed(() => {
    const { year, month, day, hour, minute } = Object.fromEntries(
      GAZA_TIME.formatToParts(this.time()).map(({ type, value }) => [type, value]),
    ) as Record<Intl.DateTimeFormatPartTypes, string>;
    return { date: `${year}.${month}.${day}`, hour, minute };
  });
  protected readonly scrambledTitle = signal('');

  constructor() {
    const timer = setInterval(() => this.time.set(new Date()), 1000);
    inject(DestroyRef).onDestroy(() => clearInterval(timer));
    effect((onCleanup) => {
      onCleanup(scramble(TITLES[this.activeTab()], GLYPHS, 25, (text) => this.scrambledTitle.set(text)));
    });
  }
}
