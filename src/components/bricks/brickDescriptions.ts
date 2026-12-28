import type { BrickIconId, BrickUsageLink } from './brickIcons';

export const BRICK_DESCRIPTIONS: Record<BrickIconId, string> = {
  // Languages
  typescript:
    'Primary language across the Mia-Platform design system, RAG Chatbot, Video Manager, this portfolio, and public web products.',
  javascript:
    'Built the custom Room Planner WebGL 2.0 graphics engine, Conway Game of Life, and interactive browser prototypes.',
  python:
    'Powered the Neural Scene Rendering MSc thesis, 3D Room Reconstruction, Abbot AVI 2018 research, and Hash Code 2022.',
  java:
    'Used for core software engineering coursework and the Lorenzo il Magnifico board-game project at Politecnico di Milano.',
  swift:
    'Built the native iPad companion app for the Abbot AVI 2018 educational study evaluated with 160 children.',

  // Front-end
  react:
    'Core UI library for the Mia-Platform open-source design system, RAG Chatbot, Video Manager, and this portfolio.',
  reactnative:
    'Built cross-platform native iOS and Android UI flows, responsive media playback ergonomics, and mobile prototypes.',
  expo:
    'Used for managed React Native builds, native device APIs, and rapid iOS and Android iteration workflows.',
  nextjs:
    'Used for full-stack TypeScript web apps and prototypes including the RAG Chatbot challenge.',
  redux:
    'Managed complex client-side application state across full-stack React web interfaces.',
  tailwind:
    'Utility-first styling for rapid responsive layouts and modern TypeScript web prototypes.',
  antdesign:
    'Foundation component library customized and extended inside the Mia-Platform open-source design system.',
  mui:
    'Built the responsive folder browsing and video-streaming interface for Video Manager (Synthesia).',
  stenciljs:
    'Authored modular Web Components for Mia-Platform microfrontend back-office surfaces.',
  storybook:
    'Maintained interactive component documentation, states, and token previews for Mia-Platform Design System.',
  figma:
    'Bridged design tokens, UI specs, and component contracts across Mia-Platform Design System and product work.',
  vite:
    'Fast bundler and dev server powering this portfolio, design-system showcase, and `/tiles` explorer.',
  css:
    'Authored semantic design tokens, dark-mode themification, editorial layouts, and reduced-motion animations.',
  gsap:
    'High-frame-rate timeline choreography and scroll-linked motion for responsive, media-rich web interfaces.',
  radix:
    'Accessible, unstyled UI primitives (tabs, dialogs, scroll areas, avatars) powering keyboard-friendly React and Next.js interfaces including RAG Chatbot.',
  zustand:
    'Minimal, hook-first React state management powering conversational UI state in RAG Chatbot and production web applications.',

  // Back-end & Data
  node:
    'Runtime for backend APIs, tooling scripts, build generators, and Hash Code 2022 experiments.',
  fastify:
    'High-throughput Node.js service framework used for lightweight backend APIs at Mia-Platform.',
  graphql:
    'Typed API query layer powering folder navigation and media streaming inside Video Manager (Synthesia).',
  relay:
    'GraphQL client managing normalized caching and data fetching inside Video Manager (Synthesia).',
  supabase:
    'Used in full-stack TypeScript prototypes for auth, Postgres storage, and rapid backend workflows.',
  mongodb:
    'Document and GridFS file storage powering video persistence and metadata in Video Manager (Synthesia).',
  postgres:
    'Relational database schema design and querying across full-stack web applications.',

  // Cloud & Tooling
  docker:
    'Containerized the multi-service Video Manager API and UI stack via Docker Compose and Mia-Platform workflows.',
  kubernetes:
    'Deployed and operated composable microservice architectures on the Mia-Platform digital integration hub.',
  vercel:
    'Live deployment host for the RAG Chatbot (Eloquent AI) prototype and preview environments.',
  github:
    'Managed open-source repositories, CI/CD workflows with GitHub Actions, sprint tracking in GitHub Projects, and GitHub Pages deploys.',
  gitlab:
    'CI/CD pipelines, code reviews, and release automation across Mia-Platform product repositories.',
  playwright:
    'End-to-end browser testing and visual verification across responsive web user flows.',
  jest:
    'Unit and integration test suite ensuring reliability across Mia-Platform components and TypeScript utilities.',
  posthog:
    'Product analytics, session insights, and feature-flag experimentation across production web and mobile apps.',
  sentry:
    'Real-time crash reporting, stack-trace diagnostics, and release health monitoring across iOS, Android, and Next.js surfaces.',
  amplitude:
    'Event taxonomy, funnel telemetry, and retention analytics across browser and server-side web flows.',
  firebase:
    'Native push-notification delivery and cross-platform cloud messaging across iOS and Android mobile apps.',
  aws:
    'Cloud object storage (S3 presigned media delivery) and serverless Lambda workflows powering media-rich web applications.',
  maestro:
    'Automated end-to-end UI testing flows for native iOS and Android apps across real user journeys.',

  // AI & ML
  claude:
    'AI workflow and coding assistant used across rapid prototyping and applied AI projects like RAG Chatbot.',
  codex:
    'AI coding agent integrated into iterative engineering workflows, refactoring, and prototype exploration.',
  antigravity:
    'AI-first agentic development platform used across personal projects, rapid prototyping, and building this portfolio.',
  pytorch:
    'Trained variational autoencoders and volumetric raytracing models for the Neural Scene Rendering MSc thesis.',
  tensorflow:
    'Deep-learning experimentation for computer vision and coursework projects between Milan and Shanghai.',
  keras:
    'Rapid neural-network prototyping for image classification and Fashion-MNIST experiments at Politecnico di Milano.',
  scikitlearn:
    'Classical ML baselines, evaluation metrics, and clustering inside the 2018–2019 Machine Learning project.',
  pandas:
    'Dataset preprocessing, experiment tracking, and analysis notebooks across academic ML projects.',
  ai:
    'Structured Model Context Protocol (MCP) tool design and agent-ready workflows powering modern AI apps and this portfolio.',

  // Graphics
  opencv:
    'Image processing, camera calibration, depth estimation, and object tracking in Abbot, 3D Room, and SJTU research.',
  blender:
    'Generated synthetic multi-camera 3D scenes and training renders for Neural Scene Rendering and Scene Reconstruction.',
  webgl:
    'Built the custom real-time WebGL 2.0 3D engine with picking and orbit cameras for Room Planner.',
  threejs:
    'Web 3D scene composition and shader studies supporting interactive spatial visualizations.',
  canvas:
    'Drives the high-performance tiled media waves, dissolve transitions, and 3D raymarched previews in this portfolio.',

  // Prototypes
  arduino:
    'Programmed embedded LED and accelerometer prototypes (`Abbot-ino`) for the AVI 2018 children study.',
  raspberrypi:
    'Edge hardware prototyping for interactive physical-computing experiments and local vision setups.',

  // Media
  finalcut:
    'Edited travel films and motion pieces, sparking an early interest in digital media and interactive software.',
  premiere:
    'Video editing, pacing, and color workflows for motion storytelling and visual demos.',
  photoshop:
    'Raster editing, compositing, and asset preparation across web projects and visual studies.',
  lightroom:
    'Photo grading and curation for personal photography collections and portfolio imagery.',
};

const REFS = {
  fankee: { label: 'Fankee', url: 'https://fankee.com' },
  miaLive: { label: 'Mia DS Live', url: 'https://mia-platform.github.io/design-system/' },
  miaRepo: { label: 'Mia DS Repo', url: 'https://github.com/mia-platform/design-system' },
  pluginLib: { label: 'Custom Plugin Lib', url: 'https://github.com/Giogia/custom-plugin-lib' },
  ragLive: { label: 'RAG Chatbot Live', url: 'https://eloquent-ai-challenge.vercel.app' },
  ragRepo: { label: 'RAG Chatbot Repo', url: 'https://github.com/Giogia/Rag-Chatbot-Eloquent-AI' },
  videoRepo: { label: 'Video Manager', url: 'https://github.com/Giogia/video-manager' },
  roomLive: { label: 'Room Planner Live', url: 'https://giogia.github.io/Room-Planner-WebGL/' },
  roomRepo: { label: 'Room Planner Repo', url: 'https://github.com/Giogia/Room-Planner-WebGL' },
  neuralRepo: { label: 'Neural Scene Rendering', url: 'https://github.com/Giogia/Neural-Scene-Rendering' },
  thesisPdf: { label: 'Thesis PDF', url: `${import.meta.env.BASE_URL}assets/docs/Giovanni-Tommasi-Thesis.pdf` },
  abbotPaper: { label: 'Abbot Paper PDF', url: `${import.meta.env.BASE_URL}assets/docs/Giovanni-Tommasi-Abbot-AVI-2018.pdf` },
  abbotRepo: { label: 'Abbot Repo', url: 'https://github.com/Giogia/Abbot' },
  abbotApp: { label: 'Abbot iPad App', url: 'https://github.com/Giogia/Abbot-app' },
  abbotIno: { label: 'Abbot-ino', url: 'https://github.com/Giogia/Abbot-ino' },
  hashCode: { label: 'Hash Code 2022', url: 'https://github.com/Gophing-Around/qualification-round-2022' },
  room3d: { label: '3D Room', url: 'https://github.com/Giogia/3d_room' },
  sceneRecon: { label: 'Scene Reconstruction', url: 'https://github.com/Giogia/Scene-Reconstruction' },
  siamfc: { label: 'SiamFC Tracking', url: 'https://github.com/Giogia/siamfc-object-tracking' },
  styleTransfer: { label: 'Style Transfer', url: 'https://github.com/Giogia/Style-Transfer-gatys-enhancement' },
  mlProj: { label: 'ML Project', url: 'https://github.com/Giogia/Machine-Learning-Project-2018-2019' },
  stereopsis: { label: 'Stereopsis', url: 'https://github.com/Giogia/Stereopsis-correlation' },
  lorenzo: { label: 'Lorenzo il Magnifico', url: 'https://github.com/Giogia/Lorenzo-il-Magnifico' },
  bubbles: { label: 'Bubbles UI', url: 'https://github.com/Giogia/bubbles' },
  portfolioRepo: { label: 'Portfolio Repo', url: 'https://github.com/Giogia/portfolio' },
  designSystem: { label: 'Design System', url: '/design-system', internal: true },
  githubRepos: {
    label: 'All GitHub Repos',
    url: 'https://github.com/Giogia?tab=repositories&q=&type=&language=&sort=stargazers',
  },
  youtube: { label: 'YouTube Channel', url: 'https://www.youtube.com/@giovannitommasi8798/videos' },
  instagram: { label: 'Instagram @giogia.s', url: 'https://www.instagram.com/giogia.s/' },
} as const satisfies Record<string, BrickUsageLink>;

export const BRICK_USAGE_LINKS: Record<BrickIconId, readonly BrickUsageLink[]> = {
  // Languages
  typescript: [REFS.fankee, REFS.miaRepo],
  javascript: [REFS.roomLive, REFS.roomRepo],
  python: [REFS.neuralRepo, REFS.abbotRepo],
  java: [REFS.lorenzo],
  swift: [REFS.abbotApp, REFS.abbotPaper],

  // Front-end
  react: [REFS.fankee, REFS.miaRepo],
  reactnative: [REFS.githubRepos],
  expo: [REFS.githubRepos],
  nextjs: [REFS.ragLive, REFS.ragRepo],
  redux: [REFS.githubRepos],
  tailwind: [REFS.ragLive, REFS.ragRepo],
  antdesign: [REFS.miaLive, REFS.miaRepo],
  mui: [REFS.videoRepo],
  stenciljs: [REFS.miaRepo, REFS.pluginLib],
  storybook: [REFS.miaLive, REFS.miaRepo],
  figma: [REFS.fankee, REFS.miaLive],
  vite: [REFS.portfolioRepo, REFS.designSystem],
  css: [REFS.fankee, REFS.designSystem],
  gsap: [REFS.githubRepos],
  radix: [REFS.ragLive, REFS.ragRepo],
  zustand: [REFS.ragLive, REFS.ragRepo],

  // Back-end & Data
  node: [REFS.hashCode, REFS.portfolioRepo],
  fastify: [REFS.miaRepo],
  graphql: [REFS.videoRepo],
  relay: [REFS.videoRepo],
  supabase: [REFS.githubRepos],
  mongodb: [REFS.videoRepo],
  postgres: [REFS.githubRepos],

  // Cloud & Tooling
  docker: [REFS.videoRepo],
  kubernetes: [REFS.miaRepo],
  vercel: [REFS.ragLive],
  github: [REFS.githubRepos, REFS.miaRepo],
  gitlab: [REFS.miaRepo],
  playwright: [REFS.portfolioRepo],
  jest: [REFS.miaRepo],
  posthog: [REFS.githubRepos],
  sentry: [REFS.githubRepos],
  amplitude: [REFS.githubRepos],
  firebase: [REFS.githubRepos],
  aws: [REFS.githubRepos],
  maestro: [REFS.githubRepos],

  // AI & ML
  claude: [REFS.ragRepo, REFS.portfolioRepo],
  codex: [REFS.portfolioRepo],
  antigravity: [REFS.portfolioRepo, REFS.githubRepos],
  pytorch: [REFS.neuralRepo, REFS.thesisPdf],
  tensorflow: [REFS.styleTransfer, REFS.siamfc],
  keras: [REFS.mlProj],
  scikitlearn: [REFS.mlProj],
  pandas: [REFS.mlProj],
  ai: [REFS.ragRepo, REFS.portfolioRepo],

  // Graphics
  opencv: [REFS.abbotRepo, REFS.room3d],
  blender: [REFS.neuralRepo, REFS.sceneRecon],
  webgl: [REFS.roomLive, REFS.roomRepo],
  threejs: [REFS.roomRepo, REFS.bubbles],
  canvas: [REFS.designSystem, REFS.portfolioRepo],

  // Prototypes
  arduino: [REFS.abbotIno, REFS.abbotPaper],
  raspberrypi: [REFS.abbotRepo],

  // Media
  finalcut: [REFS.youtube],
  premiere: [REFS.youtube],
  photoshop: [REFS.instagram],
  lightroom: [REFS.instagram],
};
