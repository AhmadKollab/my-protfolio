import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { CheckCircle2, Download, ExternalLink, FileText, RotateCcw, ZoomIn, ZoomOut } from 'lucide';
import { IconDirective } from './shared/icon.directive';
import { MotionDirective } from './shared/motion.directive';
import { trackOverlay } from './shared/overlay';
import { BodyPortalDirective } from './shared/portal.directive';
import { PresenceDirective } from './shared/presence.directive';

/** A document window that grows out of the button that opened it. */
@Component({
  selector: 'app-cv-viewer-modal',
  imports: [BodyPortalDirective, IconDirective, MotionDirective, PresenceDirective],
  templateUrl: './cv-viewer-modal.component.html',
  host: { '(window:keydown.escape)': 'isOpen() && closed.emit()' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class CvViewerModalComponent {
  readonly isOpen = input.required<boolean>();
  readonly triggerRect = input<DOMRect | null>(null);
  readonly pdfUrl = input.required<string>();
  readonly downloadFilename = input.required<string>();
  readonly closed = output<void>();

  protected readonly icons = { CheckCircle2, Download, ExternalLink, FileText, RotateCcw, ZoomIn, ZoomOut };
  protected readonly isMaximized = signal(false);
  protected readonly justDownloaded = signal(false);
  protected readonly zoomLevel = signal(100);

  protected readonly originDelta = computed(() => {
    const rect = this.triggerRect();
    if (!rect) return { x: 0, y: 16, scale: 0.94 };
    const width = Math.min(window.innerWidth * 0.94, 1024);
    return {
      x: rect.left + rect.width / 2 - window.innerWidth / 2,
      y: rect.top + rect.height / 2 - window.innerHeight / 2,
      scale: Math.min(Math.max(rect.width / width, 0.22), 0.55),
    };
  });

  constructor() {
    trackOverlay(this.isOpen);
    effect((onCleanup) => {
      if (this.isOpen()) {
        document.body.style.overflow = 'hidden';
        onCleanup(() => (document.body.style.overflow = ''));
      } else {
        untracked(() => {
          this.zoomLevel.set(100);
          this.justDownloaded.set(false);
        });
      }
    });
  }

  protected zoom(step: number): void {
    this.zoomLevel.update((level) => Math.min(175, Math.max(65, level + step)));
  }

  protected minimize(): void {
    if (this.isMaximized()) this.isMaximized.set(false);
    else this.closed.emit();
  }

  protected async download(): Promise<void> {
    const save = (href: string) => {
      const link = document.createElement('a');
      link.href = href;
      link.download = this.downloadFilename();
      document.body.append(link);
      link.click();
      link.remove();
    };
    try {
      const response = await fetch(this.pdfUrl());
      const url = URL.createObjectURL(await response.blob());
      save(url);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch {
      save(this.pdfUrl());
    }
    this.justDownloaded.set(true);
    setTimeout(() => this.justDownloaded.set(false), 4000);
  }
}
