export interface TimelineItem {
  id: string;
  period: string;
  sub: string;
  title: string;
  tags: string[];
  category: string;
  /** May contain simple inline HTML such as `<strong>`. */
  points: string[];
  isCurrent?: boolean;
}

const b = (text: string) => `<strong class="text-white font-medium">${text}</strong>`;

export const TIMELINE: TimelineItem[] = [
  {
    id: 'rogue',
    period: 'DEC 2026 — PRESENT',
    sub: '· Part-time · Remote',
    title: 'AI Software Engineer',
    tags: ['Rogue Venture Partners', 'US VC', 'Remote'],
    category: '# PRODUCTION RAG',
    isCurrent: true,
    points: ['Kept on after the internship to run and extend the production RAG system.'],
  },
  {
    id: 'rogue-intern',
    period: 'OCT 2026 — NOV 2026',
    sub: '· 2 mos · Remote',
    title: 'Agentic AI & RAG Engineering Intern',
    tags: ['Rogue Venture Partners', 'Internship', 'via Gaza Sky Geeks'],
    category: '# AGENTIC AI & RETRIEVAL',
    points: [
      `Built a production RAG system connecting Claude to the firm's legal and financial documents through a custom ${b('remote MCP server')} (read-only tools, OAuth 2.0).`,
      `Hybrid retrieval: HNSW on ${b('PostgreSQL + pgvector')} plus IDF keyword search, merged with Reciprocal Rank Fusion. 4–12 ms p50; about 9× faster than a generic Google Drive connector.`,
      'Covers about 4,300 documents and 78,600 chunks. Found all 26 matching documents in 30 s, versus 19 in 4.5 min for a generic Drive connector.',
      `${b('393 tests')}, answer-key evaluation under a fixed protocol, and every tool call logged.`,
    ],
  },
  {
    id: 'drivepal',
    period: '2024 — AUG 2026',
    sub: '· Commercial SaaS',
    title: 'Full-Stack Developer',
    tags: ['DrivePal', 'SaaS'],
    category: '# MULTI-TENANT SAAS',
    points: [
      'Multi-tenant SaaS for driving schools, piloted with first client.',
      `Built with ${b('ASP.NET Core 9')}, ${b('Angular 19')} and ${b('SQL Server')}.`,
    ],
  },
  {
    id: 'gdg',
    period: 'PRESENT',
    sub: '· Community',
    title: 'Organizer',
    tags: ['Google Developer Groups on Campus', 'Al-Aqsa University'],
    category: '# DEVELOPER COMMUNITY',
    points: [
      'Previously Chapter Lead, Google Developer Student Clubs, selected by Google (2023–2024).',
      'Organized three technical events.',
    ],
  },
  {
    id: 'university',
    period: '2022 — 2027 (EXPECTED)',
    sub: '· B.Eng.',
    title: 'Intelligent Systems & Computer Engineering Student',
    tags: ['Al-Aqsa University', 'Gaza'],
    category: '# EDUCATION',
    points: [
      'Fourth-year B.Eng. student.',
      'Coursework includes Artificial Intelligence, Machine Learning, Computer Vision, Pattern Recognition, Data Structures & Algorithms and Software Engineering.',
    ],
  },
  {
    id: 'wins',
    period: 'COMPETITIONS',
    sub: '· Hackathons',
    title: 'Startup & Hackathon Results',
    tags: ['1st place', 'Top 10'],
    category: '# WINS',
    points: [
      `${b('1st place, Startup Weekend Gaza (Kids 2)')}: co-founded and led development of Zarkasha, a reuse and recycling marketplace.`,
      `${b('Top 10 of 30 teams, Al-Qattan Hackathon')}: Breathe.`,
    ],
  },
  {
    id: 'training',
    period: 'TRAINING',
    sub: '· Courses & certificates',
    title: 'Training & Certificates',
    tags: ['267 hours', 'C1 English'],
    category: '# CONTINUOUS LEARNING',
    points: [
      `${b('Computer Vision & Neural Networks')}: Gaza Sky Geeks / Mercy Corps (100 h)`,
      `${b('Laravel Web Development')}: eLancer / UCAS (90 h)`,
      `${b('Data Structures & Algorithms')}: Gaza Sky Geeks / Mercy Corps (60 h)`,
      `${b('Angular 19 & ASP.NET Core 9')}: Udemy (17 h)`,
      `${b('EF SET English')}: C1 Advanced`,
    ],
  },
];
