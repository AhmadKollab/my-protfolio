import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import type { Project } from '@/data/projects';

/** The three key numbers of a project, and why it matters. */
@Component({
  selector: 'app-project-metrics',
  template: `
    <dl class="grid grid-cols-3 gap-2 sm:gap-3">
      @for (metric of metrics(); track metric[0]) {
        <div
          class="flex flex-col-reverse justify-end gap-1 px-3 py-2.5 sm:px-4 sm:py-3 rounded-xl border border-accent/25 bg-accent/[0.06] min-w-0"
        >
          <dt class="text-[9px] sm:text-[10px] font-mono tracking-wider text-white/60">
            {{ metric[0] }}
          </dt>
          <dd class="text-base sm:text-xl font-bold font-satoshi text-accent leading-tight">
            {{ metric[1] }}
          </dd>
        </div>
      }
    </dl>
    <p
      class="mt-3 text-xs sm:text-sm text-white/70 font-inter leading-relaxed border-l-2 border-accent/60 pl-3"
    >
      {{ project().whyItMatters }}
    </p>
  `,
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProjectMetricsComponent {
  readonly project = input.required<Project>();
  protected readonly metrics = computed(() => Object.entries(this.project().metrics));
}
