import { EMAIL } from './site';

/** Everything the Ask Ahmad terminal can say. `keywords` are searched but not shown. */
export interface Passage {
  label: string;
  keywords: string;
  text: string;
}

export const KNOWLEDGE: Passage[] = [
  {
    label: 'about me',
    keywords: 'who ahmad kollab yourself introduce bio summary background',
    text: "I'm an AI software engineer based in Gaza, Palestine. I build agentic AI and RAG systems that read the fine print, and the backends they run on. Before that I built computer vision models, multi-tenant SaaS backends, and a lot of tests. I care about systems that are measured, traceable and hard to break.",
  },
  {
    label: 'rogue venture partners',
    keywords: 'rogue build built work job experience current intern internship company',
    text: 'At Rogue Venture Partners, a US venture capital firm, I designed and shipped a production RAG system that lets the partners search and review their legal and financial documents through Claude. I started as an intern in October 2026 through Gaza Sky Geeks, and was kept on as a part-time AI Software Engineer in December. It turns a document pile into answers a partner can trust, in milliseconds, without exposing anything sensitive.',
  },
  {
    label: 'rag architecture',
    keywords:
      'rag retrieval search hybrid pipeline architecture mcp claude agent agentic llm embeddings vector rogue fast speed latency',
    text: 'My RAG pipeline goes from Google Drive through OCR, classification and legal-domain embeddings into PostgreSQL with pgvector. Retrieval runs HNSW vector search and IDF keyword search side by side and merges them with Reciprocal Rank Fusion, at 4–12 ms p50. Claude reaches it only through read-only MCP tools behind OAuth 2.0. It found all 26 matching documents in 30 s, versus 19 in 4.5 min for a generic Drive connector.',
  },
  {
    label: 'testing and evaluation',
    keywords:
      'test tests testing evaluation evaluate quality measure measured trust accuracy coverage reliable',
    text: 'I measure before I claim. The Rogue RAG system has 393 tests, an answer-key evaluation under a fixed protocol, and a log of every tool call. The car damage service has 210 tests, MovePal has 221 at 93% coverage, and CodeVault asserts real ranking against a real PostgreSQL instance.',
  },
  {
    label: 'car damage ai',
    keywords:
      'computer vision yolo segmentation detection model image photo pytorch opencv fine-tuning graduation project',
    text: 'My computer vision work is a car damage detector, my graduation project: photograph a car from four sides and get every dent, scratch and broken lamp outlined. I fine-tuned YOLOv8s-seg on 6 classes and serve it with FastAPI. A damage detector is useless if it sees dents on clean cars, so I mined hard negatives and cut false detections from 43.2% to 3.4% without hurting accuracy.',
  },
  {
    label: 'drivepal',
    keywords: 'saas driving school full-stack multi-tenant commercial angular asp.net scheduling',
    text: 'DrivePal is a commercial multi-tenant SaaS for driving schools, piloted with its first client: 174 endpoints, 40 tables and 31 screens on ASP.NET Core 9, Angular 19 and SQL Server. It makes scheduling conflicts and money errors impossible by design instead of hoping the UI catches them.',
  },
  {
    label: 'movepal',
    keywords: 'health physiotherapy children pose mediapipe webcam scrum team flask live demo',
    text: "MovePal is a live web app for children's physiotherapy. The webcam checks each exercise and rewards correct holds with stars. Children skip repetitive therapy, and a game with instant feedback keeps them doing it. I owned the backend and infrastructure in a Scrum team of seven. No image is ever stored.",
  },
  {
    label: 'codevault ai and taskflow ai',
    keywords: 'codevault taskflow laravel php semantic snippets planning kanban groq gemini llama',
    text: 'CodeVault AI finds code snippets by meaning, because you remember what code does long after you forget what you named it. TaskFlow AI turns a plain-language idea into tasks, subtasks, priorities, due dates and risk notes on a kanban board, and treats model output as untrusted input: LLMs will get things wrong, and the system stays correct anyway. Both are built with Laravel and open on my GitHub.',
  },
  {
    label: 'movies platform and inkwell',
    keywords: 'movies cinema inkwell publishing magazine blog writers',
    text: 'The Movies Platform is a cinema catalogue with roles, media and pagination on ASP.NET Core and Angular, because a real product needs more than CRUD. Inkwell is an editorial publishing platform in Laravel: writers need a calm workflow and readers need a calm page.',
  },
  {
    label: 'stack',
    keywords:
      'stack backend skills technologies tools languages frameworks frontend database python docker use know',
    text: 'For AI I use Claude, MCP, embeddings, YOLO, PyTorch and MediaPipe. My backend stack is Python with FastAPI or Flask, C# with ASP.NET Core, and PHP with Laravel. On the frontend I use Angular, TypeScript and Tailwind CSS. Data lives in PostgreSQL with pgvector, SQL Server or MySQL, and it ships with Docker, GitHub CI/CD and pytest.',
  },
  {
    label: 'location',
    keywords: 'gaza palestine based located country city timezone remote live from',
    text: "I'm based in Gaza, Palestine, and I work remotely.",
  },
  {
    label: 'availability',
    keywords:
      'available availability open role roles position freelance full-time hiring contract opportunity',
    text: `Yes. I'm open to AI engineering and full-stack roles, remote or freelance. The quickest way to reach me is ${EMAIL}, or the form on the Contact page.`,
  },
  {
    label: 'education and training',
    keywords: 'education university degree study student graduate course training certificate english',
    text: "I'm a fourth-year student in Intelligent Systems and Computer Engineering at Al-Aqsa University in Gaza, expected to graduate in 2027. I also completed 100 hours of computer vision and neural networks and 60 hours of data structures and algorithms with Gaza Sky Geeks / Mercy Corps. My English is C1 Advanced (EF SET).",
  },
  {
    label: 'community and wins',
    keywords:
      'community google gdg organizer lead hackathon startup award win won prize competition zarkasha breathe',
    text: 'I organize Google Developer Groups on Campus at Al-Aqsa University, and before that I was Chapter Lead of its Google Developer Student Club. I won 1st place at Startup Weekend Gaza (Kids 2) with Zarkasha, a reuse and recycling marketplace, and reached the top 10 of 30 teams at the Al-Qattan Hackathon with Breathe.',
  },
];
