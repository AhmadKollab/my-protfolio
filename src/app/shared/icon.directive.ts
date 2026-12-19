import { Directive, ElementRef, effect, inject, input } from '@angular/core';
import type { IconNode } from 'lucide';

/** Draws a Lucide icon into its host `<svg>`. */
@Directive({
  selector: 'svg[icon]',
  host: {
    xmlns: 'http://www.w3.org/2000/svg',
    viewBox: '0 0 24 24',
    stroke: 'currentColor',
    'stroke-linecap': 'round',
    'stroke-linejoin': 'round',
    'aria-hidden': 'true',
    '[attr.width]': 'size()',
    '[attr.height]': 'size()',
    '[attr.stroke-width]': 'strokeWidth()',
    '[attr.fill]': 'fill()',
  },
})
export class IconDirective {
  readonly icon = input.required<IconNode>();
  readonly size = input(24);
  readonly strokeWidth = input(2);
  readonly fill = input('none');

  constructor() {
    const svg = inject<ElementRef<SVGSVGElement>>(ElementRef).nativeElement;
    effect(() => {
      const [, , children = []] = this.icon() as unknown as [
        string,
        object,
        [string, Record<string, string>][]?,
      ];
      svg.replaceChildren(
        ...children.map(([tag, attributes]) => {
          const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
          for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
          return node;
        }),
      );
    });
  }
}
