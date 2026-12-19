import { ChangeDetectionStrategy, Component } from '@angular/core';

const CENTER = 180;
/** Both routes share the trunk, split after EMBED and meet again at RRF. */
const route = (x: number) => `M180 20 V168 C180 196 ${x} 186 ${x} 216 V234 C${x} 264 180 254 180 282 V424`;

/** Right side of the classified project: redacted client line, stamp and a live pipeline diagram. */
@Component({
  selector: 'app-classified-file',
  templateUrl: './classified-file.component.html',
  host: { class: 'block' },
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ClassifiedFileComponent {
  protected readonly routes = [route(88), route(272)];
  protected readonly nodes = [
    { x: CENTER, y: 20, width: 120, label: 'DRIVE' },
    { x: CENTER, y: 82, width: 160, label: 'OCR / CLASSIFY' },
    { x: CENTER, y: 144, width: 120, label: 'EMBED' },
    { x: 88, y: 225, width: 156, label: 'pgvector (HNSW)' },
    { x: 272, y: 225, width: 156, label: 'IDF keyword' },
    { x: CENTER, y: 300, width: 120, label: 'RRF' },
    { x: CENTER, y: 362, width: 120, label: 'MCP' },
    { x: CENTER, y: 424, width: 120, label: 'CLAUDE', isLast: true },
  ];
  protected readonly starts = [0, -1, -2, -3, -4, -5, -6];
  protected readonly isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
