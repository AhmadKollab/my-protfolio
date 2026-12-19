import { DOCUMENT, DestroyRef, Directive, TemplateRef, ViewContainerRef, inject } from '@angular/core';

/** Renders its template as a direct child of `<body>`, like React's `createPortal`. */
@Directive({ selector: '[bodyPortal]' })
export class BodyPortalDirective {
  constructor() {
    const { body } = inject(DOCUMENT);
    const view = inject(ViewContainerRef).createEmbeddedView(inject<TemplateRef<object>>(TemplateRef));
    const nodes = view.rootNodes as Node[];
    body.append(...nodes);
    inject(DestroyRef).onDestroy(() => {
      view.destroy();
      for (const node of nodes) node.parentNode?.removeChild(node);
    });
  }
}
