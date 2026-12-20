import { describe, expect, it } from 'vitest';
import { PROJECTS } from '@/data/projects';
import { firstSentence } from './first-sentence';

describe('firstSentence', () => {
  it('stops at the end of the sentence, not at a dot inside a word', () => {
    expect(firstSentence('Plans made with Llama 3.3 on Groq. Output is checked.')).toBe(
      'Plans made with Llama 3.3 on Groq.',
    );
    expect(firstSentence('No full stop')).toBe('No full stop');
  });

  it('takes the line on every card word for word from the description', () => {
    for (const { primaryDescription } of PROJECTS) {
      const line = firstSentence(primaryDescription);
      expect(line.length).toBeGreaterThan(20);
      expect(primaryDescription.startsWith(line)).toBe(true);
    }
  });
});
