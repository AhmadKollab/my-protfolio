const K1 = 1.5;
const B = 0.75;

const STOPWORDS = new Set(
  (
    'a about an and any are as at be been before but by can could did do does for from had has have how i if in into is it ' +
    'its let me my of on or our please she he so some tell that the their them then there these they this to us was we were ' +
    'what when where which who why will with work works would you your'
  ).split(' '),
);

/** Words visitors use, mapped to the words the passages use. */
const SYNONYMS: Record<string, string[]> = {
  ai: ['agentic', 'llm'],
  cv: ['computer', 'vision'],
  email: ['reach', 'contact'],
  contact: ['reach', 'available'],
  hire: ['available'],
  hiring: ['available'],
  job: ['role'],
  car: ['damage'],
  live: ['based'],
  location: ['gaza'],
  where: ['gaza'],
  who: ['ahmad'],
  stack: ['backend'],
  tech: ['stack'],
  technology: ['stack'],
  university: ['student'],
  study: ['student'],
};

const stem = (word: string) =>
  word.length > 3 && word.endsWith('s') && !word.endsWith('ss') ? word.slice(0, -1) : word;

const words = (text: string) => text.toLowerCase().match(/[\p{L}\p{N}]+(?:[#+]+)?/gu) ?? [];

export function tokenize(text: string): string[] {
  return words(text)
    .filter((word) => !STOPWORDS.has(word))
    .map(stem);
}

/** Query terms with their synonyms; a question word counts only through its synonym. */
export function expand(query: string): string[] {
  const related = words(query).flatMap((word) => SYNONYMS[word] ?? SYNONYMS[stem(word)] ?? []);
  return [...new Set([...tokenize(query), ...related.map(stem)])];
}

export interface Match {
  index: number;
  score: number;
}

/** A small BM25 index over texts that never change. */
export class Bm25 {
  private readonly docs: { counts: Map<string, number>; length: number }[];
  private readonly frequency = new Map<string, number>();
  private readonly averageLength: number;

  constructor(texts: string[]) {
    this.docs = texts.map((text) => {
      const tokens = tokenize(text);
      const counts = new Map<string, number>();
      for (const token of tokens) counts.set(token, (counts.get(token) ?? 0) + 1);
      for (const token of counts.keys()) this.frequency.set(token, (this.frequency.get(token) ?? 0) + 1);
      return { counts, length: tokens.length };
    });
    this.averageLength = this.docs.reduce((sum, doc) => sum + doc.length, 0) / this.docs.length;
  }

  /** The best text for a query, or null when nothing scores at least `threshold`. */
  best(query: string, threshold: number): Match | null {
    const terms = expand(query);
    let best: Match = { index: -1, score: 0 };
    this.docs.forEach((doc, index) => {
      const score = terms.reduce((sum, term) => sum + this.score(term, doc), 0);
      if (score > best.score) best = { index, score };
    });
    return best.score >= threshold ? best : null;
  }

  private score(term: string, { counts, length }: { counts: Map<string, number>; length: number }): number {
    const count = counts.get(term);
    if (!count) return 0;
    const matching = this.frequency.get(term)!;
    const idf = Math.log(1 + (this.docs.length - matching + 0.5) / (matching + 0.5));
    return (idf * count * (K1 + 1)) / (count + K1 * (1 - B + (B * length) / this.averageLength));
  }
}
