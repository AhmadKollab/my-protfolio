import { tabFromHash } from './tabs';

describe('tabFromHash', () => {
  it('reads known tabs and falls back to the profile', () => {
    expect(tabFromHash('#projects')).toBe('projects');
    expect(tabFromHash('#/Experience')).toBe('experience');
    expect(tabFromHash('#nope')).toBe('profile');
    expect(tabFromHash('')).toBe('profile');
  });
});
