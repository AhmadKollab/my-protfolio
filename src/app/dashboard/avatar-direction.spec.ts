import { AVATAR_DIRECTIONS, avatarDirection } from './avatar-direction';

describe('avatarDirection', () => {
  it('looks straight ahead when the pointer is close', () => {
    expect(avatarDirection(20, -30)).toBe('center');
  });

  it('follows the pointer to the corners', () => {
    expect(avatarDirection(-500, -200)).toBe('up-far-left');
    expect(avatarDirection(500, 200)).toBe('down-far-right');
    expect(avatarDirection(-100, 0)).toBe('left');
    expect(avatarDirection(0, -200)).toBe('up');
  });

  it('can reach every frame, and only frames that exist', () => {
    const seen = new Set<string>();
    for (let x = -600; x <= 600; x += 20)
      for (let y = -400; y <= 400; y += 20) seen.add(avatarDirection(x, y));
    expect([...seen].sort()).toEqual([...AVATAR_DIRECTIONS].sort());
  });
});
