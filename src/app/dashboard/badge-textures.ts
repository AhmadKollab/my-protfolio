import { GITHUB_USER } from '@/data/site';
import {
  generateBackBadge,
  generateFrontBadge,
  generateStrapImage,
  type BadgeData,
} from '@/effects/badge-generator';

export type GithubStats = Omit<BadgeData, 'avatarImage'>;

export interface BadgeTextures {
  front: HTMLCanvasElement;
  back: HTMLCanvasElement;
  strap: HTMLCanvasElement;
}

const AVATAR = '/avatar.webp';
const DASH = '—';

/** Printed until GitHub answers, and kept when it does not. */
export const NO_STATS: GithubStats = {
  repositories: DASH,
  contributions: DASH,
  languages: DASH,
  weeks: [],
};

let avatarImage: HTMLImageElement | null = null;

/** Resolves when the fonts and the picture printed on the badge are ready to draw. */
export async function loadBadgeAssets(): Promise<void> {
  const avatar = new Promise<void>((resolve) => {
    const image = new Image();
    image.onload = () => {
      avatarImage = image;
      resolve();
    };
    image.onerror = () => resolve();
    image.src = AVATAR;
  });
  await Promise.all([document.fonts?.ready, avatar]);
}

export function createBadge(stats: GithubStats): BadgeTextures {
  const data = { ...stats, avatarImage };
  return { strap: generateStrapImage(), front: generateFrontBadge(data), back: generateBackBadge(data) };
}

const format = (value: unknown) => (typeof value === 'number' ? value.toLocaleString('en-US') : DASH);

/** Live numbers from our own endpoint, then what GitHub's public API offers, else dashes. */
export async function fetchGithubStats(): Promise<GithubStats> {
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
