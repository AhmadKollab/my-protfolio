export const TABS = ['profile', 'projects', 'experience', 'contact'] as const;
export type Tab = (typeof TABS)[number];

export function tabFromHash(hash: string): Tab {
  const name = hash.replace(/^#\/?/, '').toLowerCase() as Tab;
  return TABS.includes(name) ? name : 'profile';
}
