import { KNOWLEDGE, type Passage } from '@/data/knowledge';
import { Bm25 } from './bm25';

const THRESHOLD = 1.2;

// Labels and keywords describe a passage better than its prose, so they count twice.
const index = new Bm25(
  KNOWLEDGE.map(({ label, keywords, text }) => [label, keywords, label, keywords, text].join(' ')),
);

/** Looks a question up in the built-in passages. Nothing leaves the browser. */
export function ask(question: string): { passage: Passage | null; ms: number } {
  const start = performance.now();
  const match = index.best(question, THRESHOLD);
  return { passage: match && KNOWLEDGE[match.index], ms: performance.now() - start };
}
