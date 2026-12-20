import { ChangeDetectionStrategy, Component, DestroyRef, inject, input, signal } from '@angular/core';
import { AlignLeft, ArrowRight, AtSign, MessageSquare, User, X } from 'lucide';
import { EMAIL as MY_EMAIL } from '@/data/site';
import { SOCIAL_LINKS } from '@/data/social-links';
import { IconDirective } from '@/shared/icon.directive';
import { MotionDirective } from '@/shared/motion.directive';
import { trackOverlay } from '@/shared/overlay';
import { BodyPortalDirective } from '@/shared/portal.directive';
import { PresenceDirective } from '@/shared/presence.directive';
import { SocialsAccordionComponent } from './socials-accordion.component';
import { TypingHeadlineComponent } from './typing-headline.component';

const EMPTY_FORM = { name: '', email: '', subject: '', message: '', honeypot: '' };
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const COOLDOWN = 5 * 60 * 1000;
const LAST_SENT = 'lastEmailSent';

@Component({
  selector: 'app-contact-page',
  imports: [
    BodyPortalDirective,
    IconDirective,
    MotionDirective,
    PresenceDirective,
    SocialsAccordionComponent,
    TypingHeadlineComponent,
  ],
  templateUrl: './contact-page.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ContactPageComponent {
  readonly isExiting = input(false);

  protected readonly icons = { AlignLeft, ArrowRight, AtSign, MessageSquare, User, X };
  protected readonly socials = SOCIAL_LINKS.map((link) => ({ ...link, name: link.title }));
  protected readonly isModalOpen = signal(false);
  protected readonly form = signal(EMPTY_FORM);
  protected readonly isSending = signal(false);
  protected readonly isSent = signal(false);
  protected readonly error = signal('');
  protected readonly sendFailed = signal(false);
  protected readonly email = MY_EMAIL;
  protected hasEntered = false;

  constructor() {
    trackOverlay(this.isModalOpen);
    const timer = setTimeout(() => (this.hasEntered = true), 1200);
    inject(DestroyRef).onDestroy(() => clearTimeout(timer));
  }

  protected patch(field: keyof typeof EMPTY_FORM, event: Event): void {
    const { value } = event.target as HTMLInputElement;
    this.form.update((form) => ({ ...form, [field]: value }));
  }

  protected async submit(): Promise<void> {
    const problem = this.validate();
    this.error.set(problem);
    this.sendFailed.set(false);
    if (problem) return;

    this.isSending.set(true);
    try {
      const response = await fetch('/api/send-message', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(this.form()),
      });
      const data = await response.json().catch(() => null);
      if (response.status === 400 && data?.error) {
        this.error.set(data.error);
        return;
      }
      if (!response.ok || !data?.success) throw new Error(data?.error ?? `HTTP ${response.status}`);

      this.isSent.set(true);
      localStorage.setItem(LAST_SENT, String(Date.now()));
      this.form.set(EMPTY_FORM);
      setTimeout(() => {
        this.isSent.set(false);
        this.isModalOpen.set(false);
      }, 2000);
    } catch {
      this.sendFailed.set(true);
    } finally {
      this.isSending.set(false);
    }
  }

  private validate(): string {
    const { name, email, message, honeypot } = this.form();
    if (honeypot) return 'Spam detected.';
    if (!name || !email || !message) return 'Please fill in all required fields.';
    if (!EMAIL.test(email)) return 'Please enter a valid email address.';
    if (message.length < 10) return 'Message must be at least 10 characters.';
    const wait = Number(localStorage.getItem(LAST_SENT) ?? 0) + COOLDOWN - Date.now();
    if (wait > 0) return `Please wait ${Math.ceil(wait / 60000)} minute(s) before sending another message.`;
    return '';
  }
}
