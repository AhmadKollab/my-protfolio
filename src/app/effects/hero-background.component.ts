import { ChangeDetectionStrategy, Component } from '@angular/core';
import { viewport } from '@/shared/media';
import { FibreArcComponent } from './fibre-arc.component';
import { PulseLinesComponent } from './pulse-lines.component';

@Component({
  selector: 'app-hero-background',
  imports: [FibreArcComponent, PulseLinesComponent],
  templateUrl: './hero-background.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeroBackgroundComponent {
  protected readonly isDesktop = viewport(() => window.innerWidth >= 768);
}
