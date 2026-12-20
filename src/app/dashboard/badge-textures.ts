import { GITHUB_USER } from '@/data/site';
import { whenIdle } from '@/shared/idle';
import {
  generateBackBadge,
  generateFrontBadge,
  generateStrapImage,
  type BadgeData,
} from '@/effects/badge-generator';

type GithubStats = Omit<BadgeData, 'avatarImage'>;

export interface BadgeTextures {
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  strap: HTMLCanvasElement;
}

const AVATAR = '/avatar.webp';
const DASH = '—';
const BADGE_FONTS = ['700 40px Doto', '400 20px "Space Mono"', '700 20px "Space Mono"', '900 24px Satoshi'];
/** The longest the badge waits for GitHub before it is drawn without the numbers. */
const STATS_WAIT = 3000;

/** Printed until GitHub answers, and kept when it does not. */
const NO_STATS: GithubStats = {
  repositories: DASH,
  contributions: DASH,
  languages: DASH,
  weeks: [],
};

let avatarImage: HTMLImageElement | null = null;

/** Resolves when the fonts and the picture printed on the badge are ready to draw. */
async function loadBadgeAssets(): Promise<void> {
  const avatar = new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => {
      avatarImage = image;
      resolve();
    };
    image.onerror = () => resolve();
    image.src = AVATAR;
  });
  // A canvas does not wait for web fonts: without this the first drawing uses a system font.
  const fonts = BADGE_FONTS.map((font) => document.fonts?.load(font));
  await Promise.allSettled([...fonts, avatar]);
}

/**
 * Draws the badge, one side per idle moment, and hands it to `ready`. Slow numbers from GitHub
 * cause a second drawing. Returns a cancel function.
 */
export function prepareBadge(ready: (textures: BadgeTextures) => void): () => void {
  let cancelled = false;
  const draw = <T>(paint: () => T) => new Promise<T>((resolve) => whenIdle(() => resolve(paint())));
  const build = async (stats: GithubStats) => {
    const data = { ...stats, avatarImage };
    const strap = await draw(generateStrapImage);
    const front = await draw(() => generateFrontBadge(data));
    const back = await draw(() => generateBackBadge(data));
    if (!cancelled) ready({ strap, front, back });
  };
  const run = async () => {
    const stats = fetchGithubStats();
    const timeout = new Promise<null>((resolve) => setTimeout(resolve, STATS_WAIT, null));
    const [inTime] = await Promise.all([Promise.race([stats, timeout]), loadBadgeAssets()]);
    if (cancelled) return;
    await build(inTime ?? NO_STATS);
    if (!inTime && !cancelled) await build(await stats);
  };
  void run();
  return () => {
    cancelled = true;
  };
}

const format = (value: unknown) => (typeof value === 'number' ? value.toLocaleString('en-US') : DASH);

/** Live numbers from our own endpoint, then what GitHub's public API offers, else dashes. */
async function fetchGithubStats(): Promise<GithubStats> {
  const data = await json('/api/github');
  if (data && !data.error) {
    return {
      repositories: format(data.repositories),
      contributions: format(data.contributions),
      languages: format(data.languages),
      weeks: Array.isArray(data.weeks) ? data.weeks : [],
    };
  }

  const user = `https://api.github.com/users/${GITHUB_USER}`;
  const [profile, repos] = await Promise.all([json(user), json(`${user}/repos?per_page=100`)]);
  const languages = Array.isArray(repos)
    ? new Set(repos.flatMap((repo: { language: string | null }) => repo.language ?? [])).size
    : undefined;
  return { ...NO_STATS, repositories: format(profile?.public_repos), languages: format(languages) };
}

async function json(url: string): Promise<any> {
  try {
    const response = await fetch(url);
    return response.ok ? await response.json() : null;
  } catch {
    return null;
  }
}
