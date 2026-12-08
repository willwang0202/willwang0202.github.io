/* Every fact on the page, in one place. Carried over verbatim
   from the previous version of the site. */

export const PROFILE = {
  name: 'Chen-An Wang',
  role: 'Data science. Applied AI. Automation.',
  intro: 'I’m a Data Science student at UC San Diego with experience in enterprise AI, business automation, and medical manufacturing. I build software that streamlines workflows and turns complex ideas into working products.',
  availability: 'Available for work',
  github: 'https://github.com/willwang0202',
  githubUser: 'willwang0202',
  email: 'wangchenan2006@gmail.com',
  linkedin: 'https://linkedin.com/in/chen-an-wang-519603333',
  location: 'San Diego, CA',
  school: 'University of California, San Diego',
  degree: 'B.S. Data Science',
  degreeStart: '2024-09-01',
  degreeEnd: '2028-06-15',
  degreeSpan: 'September 2024 to June 2028',
  languages: 'fluent in English and native in Mandarin Chinese'
};

export const EXPERIENCE = [
  {
    dates: 'Jun – Sep 2026',
    role: 'Developer Intern',
    org: 'Boehringer Ingelheim',
    desc: 'Built Power Automate and Power Apps solutions for Legal & Compliance. Evaluated and piloted LLM and document analysis tools in a regulated pharmaceutical environment, and designed SharePoint information architecture for knowledge management and compliance tracking.'
  },
  {
    dates: 'Jul – Aug 2024',
    role: 'Automation Engineer',
    org: 'Fortune Medical Instrument Corp.',
    desc: 'Quadrupled production throughput and eliminated the main assembly bottleneck with PLC and SCADA control for automated silicone fabrication. Owned equipment procurement, cleanroom installation, safety and maintenance procedures, and staff training.'
  },
  {
    dates: 'Jul – Aug 2023',
    role: 'MIS Engineer',
    org: 'Fortune Medical Instrument Corp.',
    desc: 'Built a C#, HTML, and CSS web application connecting the sales team to the company database. Self-studied the stack before the internship and delivered edge-case testing and complete documentation on time.'
  },
  {
    dates: 'Jul – Aug 2022',
    role: 'Production Team Member',
    org: 'Fortune Medical Instrument Corp.',
    desc: 'Designed wiring harnesses, developed embedded firmware, and conducted reliability analysis for a negative pressure wound therapy (NPWT) device. Co-hosted its product launch event, helping expand the customer pipeline.'
  }
];

export const TRAINING = [
  { year: '2023', title: 'MTA Python Certificate', detail: 'Microsoft Technology Associate' },
  { year: '2023', title: 'CS & AI Camp', detail: 'National Yang Ming Chiao Tung University. Built a Reversi AI in Python.' }
];

export const FEATURED = {
  name: 'iM System',
  tagline: 'A social platform for the Cytus II fan community',
  status: 'Live',
  desc: 'Built a live community platform that brings the fictional social network from Cytus II, a rhythm game, into the real world. Fans can share updates, join discussions, and connect privately in an interface inspired by the game.',
  features: [
    'Community feed for posts, photos, comments, likes, and topic-based discussions',
    'Private one-to-one and group conversations with image and sticker sharing',
    'Personal profiles, guest browsing, and notifications for mentions and replies',
    'Reporting and moderation tools to review content and manage abusive accounts',
    'Multilingual interface with game-inspired visuals and adjustable sound and motion'
  ],
  stack: ['Next.js', 'Supabase', 'PostgreSQL', 'Drizzle', 'Vercel'],
  app: 'https://imsystem.app',
  source: 'https://github.com/willwang0202/imsystem.app'
};

export const PROJECTS = [
  {
    name: 'FixRelay',
    icon: 'shield',
    desc: 'Security scanner that detects vulnerabilities and generates contextual fix prompts for model-assisted remediation.',
    tags: ['Security', 'LLM']
  },
  {
    name: 'Timbre',
    icon: 'audio-lines',
    href: 'https://timbrebrief.com',
    desc: 'Founder, 2025–present. Built an audio ML pipeline mapping 20,000+ tracks across 16 languages by emotion. Deterministic browser-based ranking returns results in under 200 ms, with no API call at search time. Anonymous Supabase analytics support offline evaluation against keyword search.',
    tags: ['Python', 'Essentia', 'sentence-transformers', 'React', 'Supabase']
  },
  {
    name: 'E-Ink Claude Monitor',
    icon: 'cpu',
    desc: 'Ambient display rendering model output to an e-ink screen for persistent, low-power information surfaces.',
    tags: ['Hardware', 'API']
  },
  {
    name: 'CloudSeed',
    icon: 'waves',
    desc: 'Algorithmic reverb plugin with real-time spectral processing and a modular signal chain.',
    tags: ['C++', 'DSP', 'VST']
  }
];

export const EXPERTISE = [
  {
    name: 'Audio & Machine Learning',
    icon: 'brain',
    desc: 'Audio feature extraction, emotion modelling, and multilingual embeddings for music discovery.',
    tags: ['TensorFlow', 'Essentia', 'librosa', 'sentence-transformers', 'Hugging Face']
  },
  {
    name: 'Enterprise AI',
    icon: 'terminal',
    desc: 'Evaluating and piloting LLMs and document analysis tools for a regulated pharmaceutical environment.',
    tags: ['LLM evaluation', 'Document analysis']
  },
  {
    name: 'Data Science',
    icon: 'chart',
    desc: 'Reproducible data pipelines, calibrated ranking models, and behavioral analytics for offline evaluation.',
    tags: ['Python', 'pandas', 'NumPy', 'SQL']
  },
  {
    name: 'Web Development',
    icon: 'code',
    desc: 'Browser-based search and database-backed applications, from sales tools to deployed products.',
    tags: ['React', 'Vite', 'Node.js', 'C#', 'Supabase', 'Vercel']
  },
  {
    name: 'Business Automation',
    icon: 'sparkles',
    desc: 'Turning Legal & Compliance workflows into enterprise apps, with structured knowledge management.',
    tags: ['Power Automate', 'Power Apps', 'Power BI', 'SharePoint']
  },
  {
    name: 'Industrial Automation',
    icon: 'cpu',
    desc: 'PLC and SCADA control systems, embedded firmware, and hands-on implementation in medical manufacturing.',
    tags: ['PLC Programming', 'SCADA', 'AutoCAD']
  }
];

export const CONTACTS = [
  { key: 'Email', value: 'wangchenan2006@gmail.com', breakAfter: 'wangchenan2006@', href: 'mailto:wangchenan2006@gmail.com' },
  { key: 'GitHub', value: 'willwang0202', href: 'https://github.com/willwang0202', external: true },
  { key: 'LinkedIn', value: 'Chen-An Wang', href: 'https://linkedin.com/in/chen-an-wang-519603333', external: true },
  { key: 'iM System', value: 'imsystem.app', href: 'https://imsystem.app', external: true },
  { key: 'Timbre', value: 'timbrebrief.com', href: 'https://timbrebrief.com', external: true }
];

export const SECTIONS = [
  { id: 'experience', label: 'Experience', title: 'Learning by building.' },
  { id: 'work', label: 'Projects', title: 'Built out of curiosity.' },
  { id: 'expertise', label: 'Expertise', title: 'A connected skill set.' },
  { id: 'activity', label: 'Activity', title: 'Activity, in the open.' },
  { id: 'contact', label: 'Contact', title: 'Let’s make something matter.' }
];
