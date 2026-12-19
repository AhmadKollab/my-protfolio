import { GITHUB_URL } from './site';

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  name: string;
  category: string;
  status: string;
  primaryDescription: string;
  details: string[];
  architecture: string;
  metrics: Record<string, string>;
  stack: string[];
  access: string;
  github: string;
  links?: ProjectLink[];
  /** Shown instead of a source button. */
  sourceNote?: string;
  /** Wide screenshots, shown in the desktop frame. */
  images: string[];
  /** Phone screenshots, shown in a phone frame beside the desktop one. */
  phoneImages?: string[];
  caption?: string;
  featured?: boolean;
  whyItMatters: string;
}

const shots = (slug: string, ...names: (string | number)[]) =>
  names.map((name) => `/projects/${slug}/${name}.webp`);

export const PROJECTS: Project[] = [
  {
    id: 'P_01',
    name: 'ROGUE RAG',
    category: 'AGENTIC AI',
    status: 'PRODUCTION',
    primaryDescription:
      'A production RAG system for a US venture capital firm. Partners ask Claude in plain language and get answers grounded in their own legal and financial documents, through a custom remote MCP server.',
    details: [
      'Remote MCP server with read-only tools and OAuth 2.0',
      'Drive ingestion: OCR, LLM classification, sensitive-file gating, legal-domain embeddings',
      'Hybrid search: HNSW (pgvector) + IDF keyword, merged with Reciprocal Rank Fusion',
      'About 4,300 legal and financial documents and 78,600 chunks, 4–12 ms p50',
      'Found all 26 matching documents in 30 s, versus 19 in 4.5 min for a generic Drive connector (9×)',
      'Answer-key evaluation under a fixed protocol; every tool call logged and traceable',
    ],
    architecture:
      'Incremental ingestion pipeline from Google Drive into PostgreSQL + pgvector. Retrieval fuses vector and keyword rankings with RRF and is exposed to Claude only through read-only MCP tools behind OAuth.',
    metrics: { LATENCY: '4–12 ms p50', SPEED: '9× vs Drive', TESTS: '393' },
    stack: ['Python', 'PostgreSQL', 'pgvector', 'Voyage AI', 'Claude', 'MCP'],
    access: 'CLASSIFIED',
    github: '',
    sourceNote: 'CLASSIFIED · SOURCE NOT PUBLIC',
    images: [],
    featured: true,
    whyItMatters:
      "Turns a firm's document pile into answers a partner can trust, in milliseconds, without exposing anything sensitive.",
  },
  {
    id: 'P_02',
    name: 'CAR DAMAGE AI',
    category: 'COMPUTER VISION',
    status: 'IN PROGRESS',
    primaryDescription:
      "My graduation project's AI service: photograph a car from four sides and get every dent, scratch and broken lamp outlined. I own the model and the FastAPI service in a team of three (Flutter, Laravel, AI).",
    details: [
      'YOLOv8s-seg fine-tuned on 6 classes: dent, scratch, crack, glass shatter, broken lamp, flat tire',
      'Hard-negative mining over 3,062 images (817 hard negatives) cut false detections from 43.2% to 3.4%',
      'YOLO11n vehicle gate: 0 of 400 no-car photos accepted',
      'FastAPI service with API-key auth, 4 views per request; CPU Docker image that runs in 1 GB RAM',
    ],
    architecture:
      "Two-stage pipeline: a YOLO11n detector crops the vehicle, then a fine-tuned YOLOv8s-seg model segments damage. Served by FastAPI to the team's Laravel backend and Flutter app.",
    metrics: { 'FALSE POSITIVES': '−92%', mAP50: '0.752', TESTS: '210' },
    stack: ['Python', 'FastAPI', 'YOLOv8', 'YOLO11', 'PyTorch', 'Docker'],
    access: 'PUBLIC',
    github: '',
    images: shots('car-damage', 'detection-front', 'detection-side'),
    phoneImages: shots('car-damage', 'app-front', 'app-side'),
    caption: "Real output from my fine-tuned model inside the team's mobile app.",
    featured: true,
    whyItMatters:
      'A damage detector is useless if it sees dents on clean cars. Measured, targeted data work fixed that without hurting accuracy.',
  },
  {
    id: 'P_03',
    name: 'DRIVEPAL',
    category: 'SAAS',
    status: 'PILOT',
    primaryDescription:
      'A commercial multi-tenant SaaS for driving schools: enrolment, licensing stages, exams, lesson scheduling and student accounts, from first application to final exam. Piloted with first client.',
    details: [
      'Double-booking of instructor, vehicle and trainee blocked in one query (half-open intervals)',
      'Auto-scheduling with a 30-day fallback search that explains which lesson moved and why',
      'Financial ledger with balances enforced by the database (computed column + trigger)',
      'JWT with rotating refresh tokens, per-school isolation, Arabic-first RTL UI',
    ],
    architecture:
      'ASP.NET Core 9 REST API with EF Core over SQL Server, multi-tenant by school, consumed by an Angular 19 SPA. 40 tables, 174 endpoints, 31 screens.',
    metrics: { ENDPOINTS: '174', TABLES: '40', SCREENS: '31' },
    stack: ['ASP.NET Core 9', 'Angular 19', 'SQL Server', 'EF Core'],
    access: 'PRIVATE',
    github: '',
    sourceNote: 'COMMERCIAL · SOURCE NOT PUBLIC',
    images: shots('drivepal', 4, 5, 'applications', 3, 6),
    featured: true,
    whyItMatters:
      'Makes scheduling conflicts and money errors impossible by design instead of hoping the UI catches them.',
  },
  {
    id: 'P_04',
    name: 'MOVEPAL',
    category: 'HEALTH-TECH',
    status: 'LIVE',
    primaryDescription:
      "A live web app for children's physiotherapy: the webcam reads the child's movement, checks the exercise and rewards correct holds with stars. Built by a team of seven in Scrum; I owned the backend and infrastructure.",
    details: [
      'Geometric pose evaluation normalised to body scale, so it works at any camera distance',
      'No image ever stored: frames deleted within the same request, even on failure',
      'Docker deploy with model weights pinned to the calibrated version',
      '221 automated tests at 93% coverage in CI',
    ],
    architecture:
      'Flask backend with MediaPipe pose estimation behind an interface (CI runs without a camera). Session progress in signed cookies, no server storage.',
    metrics: { COVERAGE: '93%', TESTS: '221', EXERCISES: '3' },
    stack: ['Python', 'Flask', 'MediaPipe', 'Docker', 'pytest'],
    access: 'PUBLIC',
    github: 'https://github.com/SE4CVndNN/movepal',
    links: [{ label: 'Live Demo', url: 'https://movepal.onrender.com' }],
    images: shots('movepal', 1, 2, 3),
    whyItMatters:
      'Children skip repetitive therapy. A game that gives instant, correct feedback keeps them doing it.',
  },
  {
    id: 'P_05',
    name: 'CODEVAULT AI',
    category: 'AI SEARCH',
    status: 'COMPLETE',
    primaryDescription:
      "Store code snippets in collections and find them by meaning, not keywords. An LLM writes each snippet's title, description and tags.",
    details: [
      'Asymmetric query/document embeddings with an HNSW index matched to cosine distance',
      'Gemini and Groq behind one interface, with text-search fallback',
      'Dashboard with language distribution and activity timeline',
      'Tests assert real ranking against a real PostgreSQL instance',
    ],
    architecture:
      'Laravel app on PostgreSQL + pgvector. Embeddings are L2-normalised after truncation; providers are swappable behind a single contract.',
    metrics: { TESTS: '58', ROUTES: '14', PROVIDERS: '2' },
    stack: ['Laravel', 'PHP', 'PostgreSQL', 'pgvector', 'Gemini', 'Groq'],
    access: 'PUBLIC',
    github: `${GITHUB_URL}/codevault`,
    images: shots('codevault', 2, 1, 3),
    whyItMatters: 'You remember what code does long after you forget what you named it.',
  },
  {
    id: 'P_06',
    name: 'TASKFLOW AI',
    category: 'AI PLANNING',
    status: 'COMPLETE',
    primaryDescription:
      'Describe a project in plain language and get tasks, subtasks, priorities, due dates and risk notes, tracked on a kanban board.',
    details: [
      'Plans generated with Llama 3.3 on Groq; model output is treated as untrusted input',
      'Unknown values defaulted, strings and counts bounded, invented dates clamped',
      'Whole plan saved in one transaction: a bad response leaves nothing behind',
      'Drag-and-drop kanban board and productivity score; tasks and subtasks editable without AI',
    ],
    architecture:
      'Laravel + MySQL. LLM output is parsed, validated and normalised before a single transactional write.',
    metrics: { TESTS: '44', ROUTES: '14', WRITES: '1 txn' },
    stack: ['Laravel', 'PHP', 'MySQL', 'Llama 3.3', 'Groq'],
    access: 'PUBLIC',
    github: `${GITHUB_URL}/TaskFlow_AI`,
    images: shots('taskflow', 1, 2, 3),
    whyItMatters: 'LLMs will get things wrong. The system stays correct anyway.',
  },
  {
    id: 'P_07',
    name: 'MOVIES PLATFORM',
    category: 'FULL-STACK',
    status: 'COMPLETE',
    primaryDescription:
      'A cinema catalogue with in-theatres and upcoming films, trailers, ratings, and a role-based admin area for movies, genres, actors, theatres and users.',
    details: [
      'Layered ASP.NET Core REST API with auth and role-based authorization',
      'Many-to-many relations (movies, genres, actors, theatres) with EF Core',
      'Poster upload, embedded YouTube trailers, user ratings',
      'Server-side pagination and filtering',
    ],
    architecture: 'ASP.NET Core Web API + EF Core over SQL Server, consumed by a standalone Angular app.',
    metrics: { ENDPOINTS: '31', SCREENS: '18', TABLES: '8' },
    stack: ['ASP.NET Core', 'Angular', 'EF Core', 'SQL Server'],
    access: 'PUBLIC',
    github: `${GITHUB_URL}/Angular-Movies`,
    links: [{ label: 'API Source', url: `${GITHUB_URL}/Movies-API` }],
    images: shots('movies', 'home', 2, 3, 4, 5, 6),
    whyItMatters:
      'A real product needs more than CRUD: roles, media, pagination and a clean contract between SPA and API.',
  },
  {
    id: 'P_08',
    name: 'INKWELL',
    category: 'PUBLISHING',
    status: 'COMPLETE',
    primaryDescription:
      'An editorial publishing platform in the spirit of modern magazines: curated feed, author profiles, categories, and a distraction-free reading view.',
    details: [
      'Editorial feed with featured and trending stories',
      'Author profiles, follow system and bookmarks',
      'Typography-first reading view',
      'Writer dashboard: draft, review, publish',
    ],
    architecture: 'Laravel + MySQL with a structured content model (articles, authors, categories).',
    metrics: { ROUTES: '40', SCREENS: '19', TABLES: '10' },
    stack: ['Laravel', 'PHP', 'MySQL'],
    access: 'PUBLIC',
    github: `${GITHUB_URL}/inkwell`,
    images: shots('inkwell', 1, 2),
    whyItMatters:
      'Writers need a calm workflow and readers need a calm page, not an admin panel with a theme.',
  },
];
