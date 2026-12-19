import { ask } from './ask';
import { expand, tokenize } from './bm25';

const label = (question: string) => ask(question).passage?.label ?? null;

describe('tokenize', () => {
  it('drops stopwords, punctuation and plurals', () => {
    expect(tokenize('What are the Agents, exactly?')).toEqual(['agent', 'exactly']);
  });

  it('adds synonyms, also for question words', () => {
    expect(expand('cv')).toContain('vision');
    expect(expand('where are you?')).toEqual(['gaza']);
  });
});

describe('ask', () => {
  it.each([
    ['what did you build at rogue?', 'rogue venture partners'],
    ['rogue', 'rogue venture partners'],
    ['how does your rag work?', 'rag architecture'],
    ['computer vision?', 'car damage ai'],
    ['any cv experience?', 'car damage ai'],
    ['where are you based?', 'location'],
    ['where do you live', 'location'],
    ['what is your stack?', 'stack'],
    ['which technologies do you use?', 'stack'],
    ['are you available?', 'availability'],
    ['can I hire you?', 'availability'],
    ['how can I contact you?', 'availability'],
    ['drivepal', 'drivepal'],
    ['tell me about movepal', 'movepal'],
    ['who are you?', 'about me'],
    ['where did you study?', 'education and training'],
    ['do you write tests?', 'testing and evaluation'],
    ['have you won any hackathon?', 'community and wins'],
  ])('answers "%s" from "%s"', (question, expected) => {
    expect(label(question)).toBe(expected);
  });

  it.each(['', '???', 'best pizza recipe', 'what is the weather', 'asdfgh'])(
    'has no match for "%s"',
    (question) => {
      expect(label(question)).toBeNull();
    },
  );
});
