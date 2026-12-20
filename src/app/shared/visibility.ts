/**
 * Calls `onChange` when `element` enters or leaves the window. Returns an unsubscribe function.
 *
 * A busy page receives several changes in one call, oldest first. Only the last one is still true:
 * reading the first would leave an element that just slid into view marked as hidden for good.
 */
export function watchVisibility(element: Element, onChange: (isVisible: boolean) => void): () => void {
  const observer = new IntersectionObserver((entries) => onChange(entries[entries.length - 1].isIntersecting));
  observer.observe(element);
  return () => observer.disconnect();
}
