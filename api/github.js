const USER = 'AhmadKollab';
const WEEKS = 26;
const LEVELS = ['NONE', 'FIRST_QUARTILE', 'SECOND_QUARTILE', 'THIRD_QUARTILE', 'FOURTH_QUARTILE'];

const query = `
  query ($login: String!) {
    user(login: $login) {
      repositories(first: 100, isFork: false, ownerAffiliations: OWNER, privacy: PUBLIC) {
        totalCount
        nodes { languages(first: 10) { nodes { name } } }
      }
      contributionsCollection {
        contributionCalendar {
          totalContributions
          weeks { contributionDays { contributionLevel date weekday } }
        }
      }
    }
  }
`;

/** Numbers and contribution calendar printed on the badge. */
export default async function handler(req, res) {
  const token = process.env.GITHUB_TOKEN;
  if (!token) return res.status(503).json({ error: 'Missing GITHUB_TOKEN' });

  try {
    const response = await fetch('https://api.github.com/graphql', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': `${USER}-Portfolio`,
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ query, variables: { login: USER } }),
    });
    const body = await response.json();
    const user = body.data?.user;
    if (!response.ok || !user) throw new Error(body.errors?.[0]?.message ?? body.message ?? 'No data');

    const calendar = user.contributionsCollection.contributionCalendar;
    const languages = user.repositories.nodes.flatMap((repo) => repo.languages.nodes.map(({ name }) => name));

    res.setHeader('Cache-Control', 's-maxage=3600, stale-while-revalidate=86400');
    return res.status(200).json({
      repositories: user.repositories.totalCount,
      languages: new Set(languages).size,
      contributions: calendar.totalContributions,
      weeks: calendar.weeks.slice(-WEEKS).map(({ contributionDays }) => ({
        start: contributionDays[0].date,
        days: contributionDays.map(({ weekday, contributionLevel }) => [
          weekday,
          Math.max(0, LEVELS.indexOf(contributionLevel)),
        ]),
      })),
    });
  } catch (error) {
    console.error('GitHub request failed:', error);
    return res.status(502).json({ error: 'Failed to fetch from GitHub' });
  }
}
