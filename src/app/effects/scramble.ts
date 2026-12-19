/** Writes `target` through `write`, settling one character every three ticks. Returns a cancel function. */
export function scramble(
  target: string,
  glyphs: string,
  speed: number,
  write: (text: string) => void,
  delay = 0,
): () => void {
  let interval = 0;
  const run = () => {
    let iteration = 0;
    interval = window.setInterval(() => {
      const settled = iteration++ / 3;
      if (iteration > target.length * 3) {
        write(target);
        clearInterval(interval);
        return;
      }
      const random = () => glyphs[Math.floor(Math.random() * glyphs.length)];
      write([...target].map((char, i) => (char === ' ' || i < settled ? char : random())).join(''));
    }, speed);
  };
  const timer = window.setTimeout(run, delay);
  return () => {
    clearTimeout(timer);
    clearInterval(interval);
  };
}
