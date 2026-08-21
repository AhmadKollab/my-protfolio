// Content + translations for the portfolio, ported from the Claude Design
// source (Portfolio.dc.html). `BASE` holds language-independent project data
// (images, tech, links); `I18N` holds the English/Arabic copy.

export interface ProjectLink {
  label: string;
  href: string;
}

export interface ProjectBase {
  img: string;
  gallery: string[];
  tech: string[];
  links: ProjectLink[];
  url: string;
  tint: string;
}

export interface ProjectCopy {
  name: string;
  kind: string;
  short: string;
  overview: string;
  problem: string;
  solution: string;
  features: string[];
  challenges: { n: string; t: string }[];
}

export type ProjectId = 'drivepal' | 'movepal' | 'codevault' | 'taskflow' | 'inkwell' | 'movies';

export const PROJECT_ORDER: ProjectId[] = ['drivepal', 'movepal', 'codevault', 'taskflow', 'inkwell', 'movies'];

const UP = 'uploads/projects screenshots';

export const BASE: Record<ProjectId, ProjectBase> = {
  drivepal: {
    img: `${UP}/school/5.png`,
    gallery: [
      `${UP}/school/5.png`,
      `${UP}/school/4.png`,
      `${UP}/school/applications.png`,
      `${UP}/school/3.png`,
      `${UP}/school/6.png`,
    ],
    tech: ['ASP.NET Core 9', 'Angular 19', 'SQL Server', 'Entity Framework Core'],
    links: [],
    url: 'commercial — source not public',
    tint: 'rgba(20,184,166,.16)',
  },
  movepal: {
    img: `${UP}/movePal/1.jpeg`,
    gallery: [`${UP}/movePal/1.jpeg`, `${UP}/movePal/2.jpeg`, `${UP}/movePal/3.jpeg`],
    tech: ['Python', 'Flask', 'MediaPipe', 'Computer Vision', 'Docker'],
    links: [
      { label: 'Live Demo', href: 'https://movepal.onrender.com' },
      { label: 'GitHub', href: 'https://github.com/SE4CVndNN/movepal' },
    ],
    url: 'movepal.onrender.com',
    tint: 'rgba(236,72,153,.16)',
  },
  codevault: {
    img: `${UP}/codevault/1.png`,
    gallery: [`${UP}/codevault/1.png`, `${UP}/codevault/2.png`, `${UP}/codevault/3.png`],
    tech: ['Laravel', 'PHP', 'PostgreSQL', 'AI Integration'],
    links: [{ label: 'GitHub', href: 'https://github.com/AhmadKollab/codevault' }],
    url: 'github.com/AhmadKollab/codevault',
    tint: 'rgba(99,102,241,.18)',
  },
  taskflow: {
    img: `${UP}/Taskflow/1.png`,
    gallery: [`${UP}/Taskflow/1.png`, `${UP}/Taskflow/2.png`, `${UP}/Taskflow/3.png`],
    tech: ['Laravel', 'PHP', 'MySQL', 'AI Features'],
    links: [{ label: 'GitHub', href: 'https://github.com/AhmadKollab/TaskFlow_AI' }],
    url: 'github.com/AhmadKollab/TaskFlow_AI',
    tint: 'rgba(56,189,248,.15)',
  },
  inkwell: {
    img: `${UP}/Inkwell/1.png`,
    gallery: [`${UP}/Inkwell/1.png`, `${UP}/Inkwell/2.png`],
    tech: ['Laravel', 'PHP', 'MySQL'],
    links: [{ label: 'GitHub', href: 'https://github.com/AhmadKollab/inkwell' }],
    url: 'github.com/AhmadKollab/inkwell',
    tint: 'rgba(148,163,184,.16)',
  },
  movies: {
    img: `${UP}/movies/Screenshot 2026-07-24 222821.png`,
    gallery: [
      `${UP}/movies/Screenshot 2026-07-24 222821.png`,
      `${UP}/movies/2.png`,
      `${UP}/movies/3.png`,
      `${UP}/movies/4.png`,
      `${UP}/movies/5.png`,
      `${UP}/movies/6.png`,
    ],
    tech: ['ASP.NET Core', 'Angular', 'Entity Framework Core', 'SQL Server'],
    links: [
      { label: 'Frontend — GitHub', href: 'https://github.com/AhmadKollab/Angular-Movies' },
      { label: 'API — GitHub', href: 'https://github.com/AhmadKollab/Movies-API' },
    ],
    url: 'github.com/AhmadKollab/Angular-Movies',
    tint: 'rgba(251,191,36,.13)',
  },
};

export interface NavItem {
  id: string;
  label: string;
}

export interface Translation {
  logo: string;
  langBtn: string;
  nav: NavItem[];
  hero: {
    badge: string;
    name1: string;
    name2: string;
    roles: string;
    desc: string;
    btnProjects: string;
    btnCV: string;
    btnContact: string;
    chip1: string;
    chip2: string;
  };
  about: {
    k: string;
    title: string;
    lead: string;
    cards: { n: string; t: string; d: string }[];
  };
  skills: {
    k: string;
    title: string;
    cats: { name: string; items: string[] }[];
  };
  proj: { k: string; title: string; sub: string };
  timeline: {
    k: string;
    title: string;
    items: { y: string; t: string; d: string }[];
  };
  contact: {
    k: string;
    title: string;
    sub: string;
    lEmail: string;
  };
  detail: {
    back: string;
    overview: string;
    problem: string;
    solution: string;
    features: string;
    demo: string;
    demoSoon: string;
    demoSub: string;
    gallery: string;
    stack: string;
    challenges: string;
    ctaT: string;
    ctaD: string;
    more: string;
  };
  footer: { rights: string; email: string };
  projects: Record<ProjectId, ProjectCopy>;
}

export const I18N: Record<'en' | 'ar', Translation> = {
  en: {
    logo: 'Ahmad Kollab',
    langBtn: 'العربية',
    nav: [
      { id: 'about', label: 'About' },
      { id: 'skills', label: 'Skills' },
      { id: 'projects', label: 'Projects' },
      { id: 'journey', label: 'Journey' },
      { id: 'contact', label: 'Contact' },
    ],
    hero: {
      badge: 'Available for opportunities',
      name1: 'Ahmad',
      name2: 'Kollab',
      roles: 'Full Stack Developer · Backend Engineer · AI Enthusiast',
      desc: 'I build scalable web applications and intelligent systems using modern technologies including Laravel, ASP.NET Core, Angular, and AI-powered solutions.',
      btnProjects: 'View Projects',
      btnCV: 'Download CV',
      btnContact: 'Contact Me',
      chip1: 'Laravel · ASP.NET Core',
      chip2: 'AI & Computer Vision',
    },
    about: {
      k: 'About',
      title: 'Engineering real products, end to end',
      lead: 'I am a Full Stack Developer and Intelligent Systems & Computer Engineering student. My focus is backend development, software architecture, and API design — building reliable systems with Laravel and ASP.NET Core, and exploring how AI and Computer Vision can power real-world applications.',
      cards: [
        { n: '01', t: 'Engineering foundation', d: 'Intelligent Systems & Computer Engineering — strong grounding in algorithms, software engineering, and intelligent systems.' },
        { n: '02', t: 'Backend at the core', d: 'Software architecture, API development, and reliable data-driven systems with Laravel and ASP.NET Core.' },
        { n: '03', t: 'AI & Computer Vision', d: 'Machine learning, deep learning, and vision pipelines with Python, OpenCV, and MediaPipe — integrated into real applications.' },
        { n: '04', t: 'Product mindset', d: 'From idea to shipped software: complete products with clean architecture, thoughtful UX, and production quality.' },
      ],
    },
    skills: {
      k: 'Skills',
      title: 'Tools I work with',
      cats: [
        { name: 'Backend', items: ['Laravel', 'PHP', 'ASP.NET Core', 'C#', 'REST APIs', 'Entity Framework Core', 'SQL Server', 'MySQL'] },
        { name: 'Frontend', items: ['Angular', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS'] },
        { name: 'AI & Computer Vision', items: ['Python', 'Machine Learning', 'Deep Learning', 'OpenCV', 'MediaPipe'] },
        { name: 'Tools', items: ['Git', 'GitHub', 'Docker', 'Postman'] },
      ],
    },
    proj: {
      k: 'Work',
      title: 'Featured projects',
      sub: 'Real products — from AI-powered platforms to full-stack applications. Click any project for the full case study.',
    },
    timeline: {
      k: 'Journey',
      title: 'How I got here',
      items: [
        { y: '2017', t: 'Started Programming Journey', d: 'Started learning programming fundamentals and exploring software development through programming clubs and technical activities.' },
        { y: '2022', t: 'Intelligent Systems & Computer Engineering', d: 'Began my academic journey, building foundations in software engineering, algorithms, and intelligent systems.' },
        { y: '2023', t: 'Web Development & Backend Focus', d: 'Started building web applications and sharpening backend skills with PHP, Laravel, databases, and modern web practices.' },
        { y: '2024', t: 'Full Stack Development', d: 'Expanded into full-stack development, building complete applications with Angular and API-based architectures.' },
        { y: '2025', t: 'ASP.NET Core & Modern Backend Engineering', d: 'Started working with C#, ASP.NET Core, and Entity Framework Core, building scalable backend systems.' },
        { y: '2026', t: 'AI & Computer Vision Exploration', d: 'Focused on AI, Machine Learning, and Computer Vision projects with Python, OpenCV, and MediaPipe.' },
      ],
    },
    contact: {
      k: 'Contact',
      title: 'Let’s build something',
      sub: 'Have a project, an opportunity, or just want to talk engineering and AI? My inbox is open.',
      lEmail: 'Email',
    },
    detail: {
      back: 'Back to projects',
      overview: 'Overview',
      problem: 'The Problem',
      solution: 'The Solution',
      features: 'Key Features',
      demo: 'Demo Video',
      demoSoon: 'Project Demo Coming Soon',
      demoSub: 'A full walkthrough video of this project is on the way.',
      gallery: 'Screenshots',
      stack: 'Technology Stack',
      challenges: 'Challenges & Learnings',
      ctaT: 'Want to see more?',
      ctaD: 'Want to know more? Get in touch — I’m happy to walk through the architecture and the decisions behind this project.',
      more: 'More projects',
    },
    footer: { rights: '© 2026 Ahmad Kollab. Built with care.', email: 'Email' },
    projects: {
      drivepal: {
        name: 'DrivePal',
        kind: 'Multi-tenant SaaS for driving school management',
        short: 'A complete management platform for driving schools — enrolment, licensing stages, exam batching, lesson scheduling, and student accounts.',
        overview: 'DrivePal is a commercial SaaS platform currently in pilot deployment with its first driving school. It carries a student from their initial enrolment application, through vision testing and theory examination, into practical driving lessons scheduled around instructor and vehicle availability, with a financial account tracking every charge and payment along the way. Built on ASP.NET Core with an Angular front end, it runs to 40 database tables, 174 API endpoints, and 31 screens.',
        problem: 'Driving schools juggle three scarce resources at once — instructors, vehicles, and students — across dozens of daily lessons. Paper diaries and spreadsheets produce double-bookings, lost payments, and no way to tell which students are ready to sit an exam.',
        solution: 'A single system where scheduling conflicts are impossible by design, students progress through licensing stages in the correct order, and every financial figure is enforced by the database itself rather than trusted to the application layer.',
        features: [
          'Conflict detection across instructor, vehicle, and trainee in one query',
          'Automatic schedule generation with a 30-day fallback search',
          'Staged student lifecycle from vision test to practical exam',
          'Financial ledger with database-enforced balance integrity',
          'Exam batch management with linear status workflow',
          'Arabic-first interface with full English parity',
        ],
        challenges: [
          { n: '01', t: 'Detecting instructor, vehicle, and trainee double-booking in a single query using half-open interval overlap, so consecutive lessons never falsely collide.' },
          { n: '02', t: 'Generating schedules that shift around unavailable slots and tell the user exactly which lesson moved and why, instead of returning an error.' },
          { n: '03', t: 'Pushing financial invariants into the database — a stored computed balance and a trigger — so no code path can violate them, even by mistake.' },
        ],
      },
      movepal: {
        name: 'MovePal',
        kind: 'Pose-estimation platform for children’s physiotherapy',
        short: 'A live web app that reads a child’s movement from a webcam and returns real-time feedback, turning therapy exercises into a game.',
        overview: 'MovePal supports children through physiotherapy exercises using pose estimation. A webcam reads the child’s movement, the system evaluates whether the exercise was performed correctly, and instant feedback and stars keep them engaged. Built by a team of six over three weeks under Scrum, it is deployed and publicly accessible. I owned the backend and infrastructure and contributed to the movement-evaluation logic.',
        problem: 'Physiotherapy for children depends on repeating the same exercises daily, and repetition is exactly what children abandon. Without a therapist watching every session, there is no feedback on whether a movement was even performed correctly.',
        solution: 'Turn the exercise into a game. Pose estimation checks the movement geometrically — joint angles, distances between landmarks, thresholds scaled to body size — and rewards a correct hold with instant feedback and stars.',
        features: [
          'Real-time pose detection with skeleton overlay on the camera feed',
          'Geometric movement evaluation across three exercise types',
          'Instant feedback and star-based scoring',
          'No image ever stored — frames deleted within the same request',
          'Session progress persisted in signed cookies, no server storage',
          '221 automated tests at 93% coverage running in CI',
        ],
        challenges: [
          { n: '01', t: 'Evaluating a pose from landmark coordinates — joint angles and distances normalised against body scale, so results hold regardless of camera distance.' },
          { n: '02', t: 'Persisting game progress in signed cookies: mutating nested session state silently fails to re-send the cookie, so all state is namespaced and reassigned wholesale.' },
          { n: '03', t: 'Deploying a computer-vision container to production, pinning model weights to an exact version because the detection thresholds were calibrated against them.' },
        ],
      },
      codevault: {
        name: 'CodeVault AI',
        kind: 'AI-powered code management platform',
        short: 'An intelligent platform that helps developers organize, manage, and improve their code using modern web technologies and AI capabilities.',
        overview: 'CodeVault AI is a Laravel-based platform where developers store and organize code snippets into collections, tag them, and find them again instantly. Beyond classic search, it lets you search snippets by meaning — describe what the code does and the platform finds it. A dashboard surfaces language distribution, recent activity, and collection stats at a glance.',
        problem: 'Developers accumulate reusable code across repos, gists, and notes apps. Months later, finding "that pagination helper" means digging through projects — exact keywords are forgotten, and context is lost.',
        solution: 'A single organized vault: snippets grouped into collections with tags and language metadata, powered by AI-assisted semantic search so you can find code by describing its intent, not its exact name.',
        features: ['Semantic "search by meaning" across all snippets', 'Collections, tags, and language metadata', 'Dashboard with language distribution analytics', 'Activity timeline of recent changes', 'Syntax-highlighted snippet viewer with quick copy'],
        challenges: [
          { n: '01', t: 'Designing a relational schema for snippets, collections, and tags that keeps filtering and stats queries fast as the vault grows.' },
          { n: '02', t: 'Integrating AI meaningfully — semantic search had to feel instant and accurate, not like a bolted-on gimmick.' },
          { n: '03', t: 'Building a clean snippet-viewing experience with syntax highlighting across many languages.' },
        ],
      },
      taskflow: {
        name: 'TaskFlow AI',
        kind: 'AI productivity platform',
        short: 'An intelligent task management platform that combines productivity workflows with AI-powered assistance to organize and improve daily work.',
        overview: 'TaskFlow AI is a Laravel-based project management tool where AI does the heavy lifting of planning. Describe a project and TaskFlow generates a complete roadmap — milestones, tasks, dependencies, and time estimates — then tracks execution on a kanban board with progress and productivity metrics.',
        problem: 'Starting a project is easy; planning it well is not. Breaking work into realistic tasks, estimating effort, and spotting risks takes experience and time most people skip — so projects drift.',
        solution: 'AI-generated project plans: TaskFlow analyzes a plain-language project description and produces milestones, task breakdowns, and risk warnings automatically, keeping the plan visible on a kanban board as work progresses.',
        features: ['AI-generated roadmaps from a project description', 'Kanban board with Todo / In Progress / Done', 'Risk & dependency detection on tasks', 'Productivity score and progress tracking', 'AI assistant and calendar views'],
        challenges: [
          { n: '01', t: 'Prompting and structuring AI output so generated plans are consistent, realistic, and map cleanly onto database models.' },
          { n: '02', t: 'Designing a kanban interaction model with priorities, risks, and progress that stays readable and fast.' },
          { n: '03', t: 'Balancing AI assistance with manual control — users can always create and edit projects without AI.' },
        ],
      },
      inkwell: {
        name: 'InkWell',
        kind: 'Content management platform',
        short: 'A Laravel-based content publishing platform providing an organized environment to create, manage, and publish digital content.',
        overview: 'InkWell is an editorial publishing platform in the spirit of modern magazines: a curated feed with featured stories, author profiles, categories, and a distraction-free reading experience. Writers get a clean dashboard for drafting and publishing; readers get trending lists, bookmarks, and a beautiful serif reading view.',
        problem: 'Generic CMS tools are either bloated or bland — writers need an organized publishing workflow, and readers need a focused, elegant reading experience, not an admin panel with a theme.',
        solution: 'A purpose-built publishing platform: structured content model (articles, authors, categories), an editorial front page with featured and trending stories, and a typography-first article view.',
        features: ['Editorial feed with featured stories', 'Author profiles and follow system', 'Categories, trending, and bookmarks', 'Distraction-free typographic reading view', 'Writer dashboard for drafting and publishing'],
        challenges: [
          { n: '01', t: 'Modeling flexible editorial content — featured slots, trending ranks, and categories — without over-complicating the schema.' },
          { n: '02', t: 'Crafting a typography-driven reading experience that stays fast and accessible.' },
          { n: '03', t: 'Building clean authoring workflows: draft, review, publish.' },
        ],
      },
      movies: {
        name: 'Movies Application',
        kind: 'Full Stack web application',
        short: 'A full-stack movie application built with ASP.NET Core and Angular, demonstrating modern API architecture and frontend-backend integration.',
        overview: 'A complete cinema catalogue: browse films in theaters and upcoming releases, watch trailers, rate movies, and manage the whole catalogue — genres, actors, theaters, and users — through an admin area. The Angular frontend consumes a REST API built with ASP.NET Core and Entity Framework Core over SQL Server.',
        problem: 'Building a real product means more than CRUD: authentication and roles, admin vs. user capabilities, media handling, pagination, and a clean API contract between a SPA frontend and a .NET backend.',
        solution: 'A layered ASP.NET Core REST API with EF Core and SQL Server, consumed by a standalone Angular app — with role-based admin (manage movies, genres, actors, theaters, users), ratings, and trailer embedding.',
        features: ['Film catalogue with in-theaters and upcoming sections', 'User ratings and average scores', 'Embedded YouTube trailers', 'Admin: manage movies, genres, actors, theaters', 'User management with admin roles', 'Server-side pagination and filtering'],
        challenges: [
          { n: '01', t: 'Designing a clean REST contract between the Angular SPA and the ASP.NET Core API, including auth and role-based authorization.' },
          { n: '02', t: 'Modeling many-to-many relations (movies–genres–actors–theaters) efficiently with Entity Framework Core.' },
          { n: '03', t: 'Handling media (posters, trailers) and pagination for a smooth browsing experience.' },
        ],
      },
    },
  },
  ar: {
    logo: 'أحمد كُلاب',
    langBtn: 'EN',
    nav: [
      { id: 'about', label: 'نبذة' },
      { id: 'skills', label: 'المهارات' },
      { id: 'projects', label: 'المشاريع' },
      { id: 'journey', label: 'الرحلة' },
      { id: 'contact', label: 'تواصل' },
    ],
    hero: {
      badge: 'متاح لفرص العمل',
      name1: 'أحمد',
      name2: 'كُلاب',
      roles: 'مطوّر Full Stack · مهندس Backend · شغوف بالذكاء الاصطناعي',
      desc: 'أبني تطبيقات ويب قابلة للتوسّع وأنظمة ذكية باستخدام تقنيات حديثة مثل Laravel و ASP.NET Core و Angular وحلول مدعومة بالذكاء الاصطناعي.',
      btnProjects: 'استعرض المشاريع',
      btnCV: 'تحميل السيرة الذاتية',
      btnContact: 'تواصل معي',
      chip1: 'Laravel · ASP.NET Core',
      chip2: 'الذكاء الاصطناعي والرؤية الحاسوبية',
    },
    about: {
      k: 'نبذة',
      title: 'هندسة منتجات حقيقية، من الفكرة إلى الإطلاق',
      lead: 'أنا مطوّر Full Stack وطالب هندسة الأنظمة الذكية والحاسوب. تركيزي الأساسي على تطوير الأنظمة الخلفية، وهندسة البرمجيات، وتصميم واجهات برمجة التطبيقات — ببناء أنظمة موثوقة عبر Laravel و ASP.NET Core، واستكشاف كيف يمكن للذكاء الاصطناعي والرؤية الحاسوبية أن تُشغّل تطبيقات واقعية.',
      cards: [
        { n: '٠١', t: 'أساس هندسي', d: 'هندسة الأنظمة الذكية والحاسوب — أساس متين في الخوارزميات وهندسة البرمجيات والأنظمة الذكية.' },
        { n: '٠٢', t: 'الـ Backend في الصميم', d: 'هندسة البرمجيات وتطوير واجهات برمجة التطبيقات وأنظمة بيانات موثوقة عبر Laravel و ASP.NET Core.' },
        { n: '٠٣', t: 'الذكاء الاصطناعي والرؤية الحاسوبية', d: 'تعلّم الآلة والتعلّم العميق ومعالجة الصور عبر Python و OpenCV و MediaPipe — مدمجة في تطبيقات حقيقية.' },
        { n: '٠٤', t: 'عقلية المنتج', d: 'من الفكرة إلى برمجيات جاهزة: منتجات كاملة بمعمارية نظيفة وتجربة استخدام مدروسة وجودة إنتاجية.' },
      ],
    },
    skills: {
      k: 'المهارات',
      title: 'الأدوات التي أعمل بها',
      cats: [
        { name: 'الأنظمة الخلفية', items: ['Laravel', 'PHP', 'ASP.NET Core', 'C#', 'REST APIs', 'Entity Framework Core', 'SQL Server', 'MySQL'] },
        { name: 'الواجهات الأمامية', items: ['Angular', 'TypeScript', 'HTML', 'CSS', 'Tailwind CSS'] },
        { name: 'الذكاء الاصطناعي والرؤية الحاسوبية', items: ['Python', 'Machine Learning', 'Deep Learning', 'OpenCV', 'MediaPipe'] },
        { name: 'أدوات', items: ['Git', 'GitHub', 'Docker', 'Postman'] },
      ],
    },
    proj: {
      k: 'الأعمال',
      title: 'مشاريع مميزة',
      sub: 'منتجات حقيقية — من منصات مدعومة بالذكاء الاصطناعي إلى تطبيقات متكاملة. اضغط على أي مشروع لقراءة دراسة الحالة كاملة.',
    },
    timeline: {
      k: 'الرحلة',
      title: 'كيف وصلت إلى هنا',
      items: [
        { y: '2017', t: 'بداية رحلة البرمجة', d: 'بدأت تعلّم أساسيات البرمجة واستكشاف تطوير البرمجيات عبر النوادي البرمجية والأنشطة التقنية.' },
        { y: '2022', t: 'هندسة الأنظمة الذكية والحاسوب', d: 'بدأت رحلتي الأكاديمية، وبنيت أساسًا في هندسة البرمجيات والخوارزميات والأنظمة الذكية.' },
        { y: '2023', t: 'تطوير الويب والتركيز على الـ Backend', d: 'بدأت ببناء تطبيقات ويب وصقل مهاراتي في الأنظمة الخلفية عبر PHP و Laravel وقواعد البيانات.' },
        { y: '2024', t: 'تطوير Full Stack', d: 'توسّعت نحو التطوير المتكامل ببناء تطبيقات كاملة عبر Angular ومعماريات قائمة على واجهات برمجة التطبيقات.' },
        { y: '2025', t: 'ASP.NET Core وهندسة Backend حديثة', d: 'بدأت العمل بـ C# و ASP.NET Core و Entity Framework Core لبناء أنظمة خلفية قابلة للتوسّع.' },
        { y: '2026', t: 'استكشاف الذكاء الاصطناعي والرؤية الحاسوبية', d: 'ركّزت على مشاريع الذكاء الاصطناعي وتعلّم الآلة والرؤية الحاسوبية عبر Python و OpenCV و MediaPipe.' },
      ],
    },
    contact: {
      k: 'تواصل',
      title: 'لنبنِ شيئًا معًا',
      sub: 'لديك مشروع أو فرصة عمل، أو تريد الحديث عن الهندسة والذكاء الاصطناعي؟ بريدي مفتوح دائمًا.',
      lEmail: 'البريد الإلكتروني',
    },
    detail: {
      back: 'العودة إلى المشاريع',
      overview: 'نظرة عامة',
      problem: 'المشكلة',
      solution: 'الحل',
      features: 'أبرز الميزات',
      demo: 'فيديو تجريبي',
      demoSoon: 'العرض التجريبي قادم قريبًا',
      demoSub: 'فيديو شامل يستعرض هذا المشروع في الطريق.',
      gallery: 'لقطات من المشروع',
      stack: 'التقنيات المستخدمة',
      challenges: 'التحديات والدروس',
      ctaT: 'تريد رؤية المزيد؟',
      ctaD: 'تريد معرفة المزيد؟ تواصل معي — يسعدني أن أشرح المعمارية والقرارات خلف هذا المشروع.',
      more: 'مشاريع أخرى',
    },
    footer: { rights: '© 2026 أحمد كُلاب. صُنع بعناية.', email: 'البريد' },
    projects: {
      drivepal: {
        name: 'DrivePal',
        kind: 'منصة SaaS متعددة المستأجرين لإدارة مدارس تعليم القيادة',
        short: 'نظام إدارة متكامل لمدارس القيادة — التسجيل، ومراحل الترخيص، ودفعات الامتحانات، وجدولة الدروس، وحسابات الطلاب.',
        overview: 'DrivePal منصة SaaS تجارية في تشغيل تجريبي مع أول مدرسة قيادة. تحمل الطالب من طلب التسجيل الأول، مروراً بفحص النظر والامتحان النظري، وصولاً إلى الدروس العملية المجدولة وفق توفّر المدرّبين والسيارات، مع حساب مالي يتتبّع كل رسم وكل دفعة. مبنية بـASP.NET Core وواجهة Angular، وتضم ٤٠ جدولاً و١٧٤ نقطة نهاية و٣١ شاشة.',
        problem: 'مدارس القيادة توازن بين ثلاثة موارد شحيحة في آن واحد — المدرّبون والسيارات والطلاب — عبر عشرات الدروس يومياً. والدفاتر الورقية والجداول تنتج حجوزات مزدوجة، ومدفوعات ضائعة، ولا طريقة لمعرفة أي الطلاب جاهز لدخول الامتحان.',
        solution: 'نظام واحد يستحيل فيه تعارض المواعيد بحكم التصميم، ويتدرّج فيه الطالب عبر مراحل الترخيص بالترتيب الصحيح، وتُفرض فيه كل قيمة مالية على مستوى قاعدة البيانات لا على مستوى التطبيق.',
        features: [
          'كشف التعارض بين المدرّب والسيارة والطالب في استعلام واحد',
          'توليد تلقائي للجداول مع بحث بديل عبر ثلاثين يوماً',
          'مسار متدرّج للطالب من فحص النظر حتى الامتحان العملي',
          'سجل مالي بقيود مفروضة من قاعدة البيانات',
          'إدارة دفعات الامتحانات بمسار حالات خطي',
          'واجهة عربية أولاً بتطابق كامل مع الإنجليزية',
        ],
        challenges: [
          { n: '٠١', t: 'كشف ازدواج حجز المدرّب والسيارة والطالب في استعلام واحد بمنطق الفترة نصف المفتوحة، فلا تتصادم الدروس المتتالية زوراً.' },
          { n: '٠٢', t: 'توليد جداول تلتفّ حول المواعيد غير المتاحة وتخبر المستخدم أي درس أُزيح ولماذا، بدل إرجاع رسالة خطأ.' },
          { n: '٠٣', t: 'دفع القيود المالية إلى قاعدة البيانات — رصيد محسوب مخزّن وTrigger — فلا يستطيع أي مسار كود خرقها ولو بالخطأ.' },
        ],
      },
      movepal: {
        name: 'MovePal',
        kind: 'منصة تقدير وضعية لعلاج الأطفال الطبيعي',
        short: 'تطبيق ويب يعمل الآن، يقرأ حركة الطفل من الكاميرا ويعطي تغذية راجعة فورية، فيحوّل تمارين العلاج إلى لعبة.',
        overview: 'MovePal يساعد الأطفال في تمارين العلاج الطبيعي باستخدام تقدير الوضعية. تقرأ الكاميرا حركة الطفل، ويقيّم النظام صحة أداء التمرين، وتُبقيه التغذية الراجعة الفورية والنجوم متفاعلاً. بُني بفريق من ستة خلال ثلاثة أسابيع بمنهجية Scrum، وهو منشور ومتاح للجميع. تولّيت البنية الخلفية والبنية التحتية، وساهمت في منطق تقييم الحركة.',
        problem: 'العلاج الطبيعي للأطفال يعتمد على تكرار التمارين نفسها يومياً، والتكرار هو بالضبط ما يهجره الأطفال. ودون معالج يراقب كل جلسة، لا توجد تغذية راجعة عمّا إذا كانت الحركة قد أُدّيت بشكل صحيح أصلاً.',
        solution: 'تحويل التمرين إلى لعبة. يفحص تقدير الوضعية الحركة هندسياً — زوايا المفاصل، والمسافات بين المعالم، وعتبات مقيسة على حجم الجسم — ويكافئ الثبات الصحيح بتغذية راجعة فورية ونجوم.',
        features: [
          'كشف وضعية لحظي مع رسم الهيكل فوق بث الكاميرا',
          'تقييم هندسي للحركة عبر ثلاثة أنواع من التمارين',
          'تغذية راجعة فورية ونظام نقاط بالنجوم',
          'لا تُخزَّن أي صورة — الإطارات تُحذف داخل الطلب نفسه',
          'حفظ تقدّم الجلسة في كوكيز موقّعة بلا تخزين على الخادم',
          '٢٢١ اختباراً آلياً بتغطية ٩٣٪ تعمل في التكامل المستمر',
        ],
        challenges: [
          { n: '٠١', t: 'تقييم الوضعية من إحداثيات المعالم — زوايا المفاصل والمسافات مطبَّعة بمقياس الجسم، فتثبت النتائج مهما تغيّرت مسافة الكاميرا.' },
          { n: '٠٢', t: 'حفظ التقدّم في كوكيز موقّعة: تعديل الحالة المتداخلة لا يعيد إرسال الكوكي بصمت، فحُصرت الحالة تحت مفتاح واحد يُعاد إسناده كاملاً.' },
          { n: '٠٣', t: 'نشر حاوية رؤية حاسوبية في الإنتاج، مع تثبيت أوزان النموذج على إصدار محدد لأن عتبات الكشف مُعايرة عليها.' },
        ],
      },
      codevault: {
        name: 'CodeVault AI',
        kind: 'منصة إدارة أكواد مدعومة بالذكاء الاصطناعي',
        short: 'منصة ذكية تساعد المطوّرين على تنظيم وإدارة وتحسين أكوادهم باستخدام تقنيات الويب الحديثة وقدرات الذكاء الاصطناعي.',
        overview: 'CodeVault AI منصة مبنية بـ Laravel يخزّن فيها المطوّرون مقاطع الكود وينظّمونها في مجموعات مع وسوم وبيانات لغوية. إلى جانب البحث التقليدي، تتيح البحث بالمعنى — صِف ما يفعله الكود وستجده المنصة. وتعرض لوحة التحكم توزيع اللغات والنشاط الأخير وإحصاءات المجموعات في لمحة.',
        problem: 'يتراكم لدى المطوّرين كود قابل لإعادة الاستخدام موزّع بين المستودعات والملاحظات. وبعد شهور، يصبح العثور على «ذلك الكود المساعد» حفرًا في المشاريع — الكلمات المفتاحية تُنسى والسياق يضيع.',
        solution: 'خزنة واحدة منظّمة: مقاطع كود ضمن مجموعات بوسوم وبيانات لغوية، مع بحث دلالي مدعوم بالذكاء الاصطناعي يتيح إيجاد الكود بوصف غرضه لا باسمه الحرفي.',
        features: ['بحث دلالي «بالمعنى» عبر كل المقاطع', 'مجموعات ووسوم وبيانات لغوية', 'لوحة تحكم بتحليلات توزيع اللغات', 'خط زمني للنشاط الأخير', 'عارض كود بتلوين صياغي ونسخ سريع'],
        challenges: [
          { n: '٠١', t: 'تصميم مخطط علاقات للمقاطع والمجموعات والوسوم يُبقي الاستعلامات سريعة مع نمو البيانات.' },
          { n: '٠٢', t: 'دمج الذكاء الاصطناعي بشكل مفيد — كان يجب أن يبدو البحث الدلالي فوريًا ودقيقًا لا ميزة شكلية.' },
          { n: '٠٣', t: 'بناء تجربة عرض كود نظيفة بتلوين صياغي يدعم لغات متعددة.' },
        ],
      },
      taskflow: {
        name: 'TaskFlow AI',
        kind: 'منصة إنتاجية مدعومة بالذكاء الاصطناعي',
        short: 'منصة إدارة مهام ذكية تجمع بين سير عمل الإنتاجية والمساعدة المدعومة بالذكاء الاصطناعي لتنظيم العمل اليومي وتحسينه.',
        overview: 'TaskFlow AI أداة إدارة مشاريع مبنية بـ Laravel يتولّى فيها الذكاء الاصطناعي عبء التخطيط. صِف مشروعك وستولّد المنصة خارطة طريق كاملة — مراحل ومهام وتبعيات وتقديرات زمنية — ثم تتابع التنفيذ عبر لوحة كانبان مع مؤشرات التقدم والإنتاجية.',
        problem: 'بدء مشروع سهل؛ أما التخطيط الجيد فلا. تقسيم العمل إلى مهام واقعية وتقدير الجهد ورصد المخاطر يحتاج خبرة ووقتًا يتجاوزه معظم الناس — فتنحرف المشاريع.',
        solution: 'خطط مشاريع مولّدة بالذكاء الاصطناعي: تحلّل TaskFlow وصفًا نصيًا بسيطًا وتنتج المراحل وتقسيمات المهام وتحذيرات المخاطر تلقائيًا، مع إبقاء الخطة مرئية على لوحة كانبان.',
        features: ['خرائط طريق مولّدة بالذكاء الاصطناعي من وصف المشروع', 'لوحة كانبان: قيد الانتظار / قيد التنفيذ / منجز', 'كشف المخاطر والتبعيات في المهام', 'مؤشر إنتاجية ومتابعة تقدم', 'مساعد ذكي وعرض تقويم'],
        challenges: [
          { n: '٠١', t: 'هيكلة مخرجات الذكاء الاصطناعي لتكون الخطط متسقة وواقعية وقابلة للتخزين في النماذج مباشرة.' },
          { n: '٠٢', t: 'تصميم تفاعل كانبان بالأولويات والمخاطر والتقدم مع بقائه واضحًا وسريعًا.' },
          { n: '٠٣', t: 'الموازنة بين مساعدة الذكاء الاصطناعي والتحكم اليدوي — يمكن دائمًا إنشاء المشاريع وتحريرها يدويًا.' },
        ],
      },
      inkwell: {
        name: 'InkWell',
        kind: 'منصة إدارة محتوى',
        short: 'منصة نشر محتوى مبنية بـ Laravel توفّر بيئة منظّمة لإنشاء المحتوى الرقمي وإدارته ونشره.',
        overview: 'InkWell منصة نشر تحريرية بروح المجلات الحديثة: صفحة رئيسية منسّقة بقصص مميزة، وملفات كتّاب، وتصنيفات، وتجربة قراءة صافية. يحصل الكتّاب على لوحة نظيفة للمسودات والنشر، والقرّاء على قوائم رائجة وإشارات مرجعية وعرض قراءة أنيق.',
        problem: 'أدوات إدارة المحتوى العامة إما متضخمة أو بلا روح — يحتاج الكتّاب سير نشر منظمًا، ويحتاج القرّاء تجربة قراءة مركّزة وأنيقة، لا لوحة إدارة بثيم جاهز.',
        solution: 'منصة نشر مبنية لغرضها: نموذج محتوى منظم (مقالات، كتّاب، تصنيفات)، وصفحة رئيسية تحريرية بقصص مميزة ورائجة، وعرض مقال يقدّم التايبوغرافيا أولًا.',
        features: ['صفحة رئيسية تحريرية بقصص مميزة', 'ملفات كتّاب ونظام متابعة', 'تصنيفات وقوائم رائجة وإشارات مرجعية', 'عرض قراءة تايبوغرافي صافٍ', 'لوحة كاتب للمسودات والنشر'],
        challenges: [
          { n: '٠١', t: 'نمذجة محتوى تحريري مرن — خانات مميزة وترتيب رائج وتصنيفات — دون تعقيد المخطط.' },
          { n: '٠٢', t: 'صياغة تجربة قراءة تايبوغرافية تبقى سريعة وسهلة الوصول.' },
          { n: '٠٣', t: 'بناء سير تأليف نظيف: مسودة، مراجعة، نشر.' },
        ],
      },
      movies: {
        name: 'تطبيق الأفلام',
        kind: 'تطبيق ويب متكامل',
        short: 'تطبيق أفلام متكامل مبني بـ ASP.NET Core و Angular يعرض معمارية API حديثة وتكاملًا بين الواجهة والخلفية.',
        overview: 'دليل سينمائي كامل: تصفّح الأفلام المعروضة والقادمة، شاهد الإعلانات، قيّم الأفلام، وأدر الكتالوج بأكمله — التصنيفات والممثلين ودور العرض والمستخدمين — عبر منطقة إدارة. تستهلك واجهة Angular واجهة REST API مبنية بـ ASP.NET Core و Entity Framework Core فوق SQL Server.',
        problem: 'بناء منتج حقيقي يتجاوز عمليات CRUD: مصادقة وأدوار، صلاحيات إدارة، معالجة وسائط، ترقيم صفحات، وعقد API نظيف بين واجهة SPA وخلفية ‎.NET.',
        solution: 'واجهة REST API طبقية بـ ASP.NET Core و EF Core و SQL Server، يستهلكها تطبيق Angular مستقل — مع إدارة قائمة على الأدوار (أفلام، تصنيفات، ممثلون، دور عرض، مستخدمون) وتقييمات وإعلانات مدمجة.',
        features: ['كتالوج أفلام بقسمي «في الصالات» و«قريبًا»', 'تقييمات المستخدمين ومتوسط الدرجات', 'إعلانات YouTube مدمجة', 'إدارة: أفلام وتصنيفات وممثلون ودور عرض', 'إدارة مستخدمين وأدوار مسؤول', 'ترقيم صفحات وتصفية من جهة الخادم'],
        challenges: [
          { n: '٠١', t: 'تصميم عقد REST نظيف بين تطبيق Angular وواجهة ASP.NET Core مع مصادقة وتفويض قائم على الأدوار.' },
          { n: '٠٢', t: 'نمذجة علاقات متعدد-إلى-متعدد (أفلام–تصنيفات–ممثلون–دور عرض) بكفاءة عبر Entity Framework Core.' },
          { n: '٠٣', t: 'معالجة الوسائط (بوسترات وإعلانات) والترقيم لتجربة تصفح سلسة.' },
        ],
      },
    },
  },
};
