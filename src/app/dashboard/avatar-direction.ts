/** Which of the 18 avatar frames looks towards a pointer at (dx, dy) from the head. */
export function avatarDirection(dx: number, dy: number): string {
  if (Math.hypot(dx, dy) < 60) return 'center';

  let column = 0;
  if (dx < -380) column = -3;
  else if (dx < -190) column = -2;
  else if (dx < -55) column = -1;
  else if (dx > 380) column = 3;
  else if (dx > 190) column = 2;
  else if (dx > 55) column = 1;

  if (dy < -45) return vertical('up', column);
  if (dy > 90) return vertical('down', column);
  return ['far-left', 'mid-left', 'left', 'center', 'right', 'right', 'far-right'][column + 3];
}

function vertical(row: 'up' | 'down', column: number): string {
  const suffix = ['far-left', 'mid-left', 'left', '', 'mid-right', 'mid-right', 'far-right'][column + 3];
  return suffix ? `${row}-${suffix}` : row;
}

export const AVATAR_DIRECTIONS = [
  'up-far-left',
  'up-mid-left',
  'up-left',
  'up',
  'up-mid-right',
  'up-far-right',
  'far-left',
  'mid-left',
  'left',
  'center',
  'right',
  'far-right',
  'down-far-left',
  'down-mid-left',
  'down-left',
  'down',
  'down-mid-right',
  'down-far-right',
];

export const avatarFrame = (direction: string) => `/avatar-frames/dir_${direction}.webp`;
