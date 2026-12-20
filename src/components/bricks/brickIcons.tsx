import type { ReactNode } from 'react';

export type BrickCategory = 'frontend' | 'graphics' | 'systems' | 'ai' | 'design' | 'mobile';

export type BrickIconId =
  | 'react'
  | 'typescript'
  | 'javascript'
  | 'vite'
  | 'css'
  | 'figma'
  | 'webgl'
  | 'threejs'
  | 'canvas'
  | 'python'
  | 'pytorch'
  | 'ai'
  | 'swift'
  | 'node';

export interface BrickIconMeta {
  id: BrickIconId;
  label: string;
  category: BrickCategory;
  render: () => ReactNode;
}

export const BRICK_ICONS: Record<BrickIconId, BrickIconMeta> = {
  react: {
    id: 'react',
    label: 'React',
    category: 'frontend',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <circle cx="12" cy="12" r="2.1" fill="currentColor" stroke="none" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="9.5" ry="3.8" transform="rotate(120 12 12)" />
      </svg>
    ),
  },
  typescript: {
    id: 'typescript',
    label: 'TypeScript',
    category: 'frontend',
    render: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M4.5 9.2h7.4v2H9.3v8.3H7.1v-8.3H4.5v-2Zm9.7 8.4c.6.4 1.5.7 2.4.7 1.1 0 1.7-.4 1.7-1.1 0-.6-.5-1-1.8-1.4-1.8-.6-2.9-1.4-2.9-3 0-1.7 1.4-2.9 3.6-2.9 1.1 0 2 .3 2.6.6l-.6 1.8c-.4-.2-1.1-.5-2-.5-1 0-1.5.4-1.5 1s.6.9 2 1.4c1.9.6 2.8 1.5 2.8 3 0 1.8-1.4 3.1-3.9 3.1-1.2 0-2.4-.3-3-.8l.6-1.9Z" />
      </svg>
    ),
  },
  javascript: {
    id: 'javascript',
    label: 'JavaScript',
    category: 'frontend',
    render: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M9.6 9.2h2.2v7.2c0 2.3-1.2 3.4-3.3 3.4-.9 0-1.7-.2-2.2-.5l.5-1.8c.4.2.9.4 1.4.4.9 0 1.4-.5 1.4-1.7V9.2Zm4.2 8.4c.6.4 1.5.7 2.4.7 1.1 0 1.7-.4 1.7-1.1 0-.6-.5-1-1.8-1.4-1.8-.6-2.9-1.4-2.9-3 0-1.7 1.4-2.9 3.6-2.9 1.1 0 2 .3 2.6.6l-.6 1.8c-.4-.2-1.1-.5-2-.5-1 0-1.5.4-1.5 1s.6.9 2 1.4c1.9.6 2.8 1.5 2.8 3 0 1.8-1.4 3.1-3.9 3.1-1.2 0-2.4-.3-3-.8l.6-1.9Z" />
      </svg>
    ),
  },
  vite: {
    id: 'vite',
    label: 'Vite',
    category: 'frontend',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <path d="M13.6 3 6.2 13.5h5.2L10.4 21l7.4-10.5h-5.2L13.6 3Z" fill="currentColor" />
      </svg>
    ),
  },
  css: {
    id: 'css',
    label: 'CSS',
    category: 'design',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M8.5 5.5C6.8 5.5 6 6.4 6 8v2.2c0 1-.6 1.8-1.7 1.8 1.1 0 1.7.8 1.7 1.8V16c0 1.6.8 2.5 2.5 2.5" />
        <path d="M15.5 5.5C17.2 5.5 18 6.4 18 8v2.2c0 1 .6 1.8 1.7 1.8-1.1 0-1.7.8-1.7 1.8V16c0 1.6-.8 2.5-2.5 2.5" />
        <circle cx="12" cy="12" r="1.4" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  figma: {
    id: 'figma',
    label: 'Figma',
    category: 'design',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
        <path d="M9.5 3.5H12v5.5H9.5a2.75 2.75 0 1 1 0-5.5Z" />
        <path d="M12 3.5h2.5a2.75 2.75 0 1 1 0 5.5H12V3.5Z" />
        <path d="M9.5 9H12v5.5H9.5a2.75 2.75 0 1 1 0-5.5Z" />
        <circle cx="14.75" cy="11.75" r="2.75" />
        <path d="M9.5 14.5H12v2.75a2.75 2.75 0 1 1-2.5-2.75Z" />
      </svg>
    ),
  },
  webgl: {
    id: 'webgl',
    label: 'WebGL',
    category: 'graphics',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5" />
        <path d="M12 3v9m0 0 8 4.5M12 12 4 16.5" />
      </svg>
    ),
  },
  threejs: {
    id: 'threejs',
    label: 'Three.js',
    category: 'graphics',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <polygon points="4,4.5 20,9.5 8.5,20" />
        <polygon points="10.2,9.5 15.2,11 11.6,14.5" fill="currentColor" />
      </svg>
    ),
  },
  canvas: {
    id: 'canvas',
    label: 'Canvas 2D',
    category: 'graphics',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
        <rect x="3.5" y="4.5" width="17" height="15" rx="2.5" />
        <path d="M6.5 15.5c2.2-5 4.2-5 5.8-1.5s3.3 2.5 5.2-3.5" />
      </svg>
    ),
  },
  python: {
    id: 'python',
    label: 'Python',
    category: 'ai',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinejoin="round" aria-hidden="true">
        <path d="M12 3.5c-3 0-3.5 1.3-3.5 2.7v2.3h7v1.2H6.7C5 9.7 3.8 11 3.8 13.5s1.2 3.7 2.9 3.7h1.8v-2.4c0-1.5 1.2-2.8 2.8-2.8h4.5c1.3 0 2.4-1 2.4-2.4V6.2c0-1.4-1.2-2.7-3.5-2.7H12Z" />
        <path d="M12 20.5c3 0 3.5-1.3 3.5-2.7v-2.3h-7v-1.2h8.8c1.7 0 2.9-1.3 2.9-3.8" />
        <circle cx="10.2" cy="6.2" r="0.9" fill="currentColor" stroke="none" />
        <circle cx="13.8" cy="17.8" r="0.9" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  pytorch: {
    id: 'pytorch',
    label: 'PyTorch',
    category: 'ai',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden="true">
        <path d="M16.2 7.8a6 6 0 1 1-8.4 0L12 3.6" />
        <circle cx="15.2" cy="5.6" r="1.3" fill="currentColor" stroke="none" />
      </svg>
    ),
  },
  ai: {
    id: 'ai',
    label: 'MCP / AI',
    category: 'ai',
    render: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M12 2.8 14.3 9.7 21.2 12l-6.9 2.3L12 21.2l-2.3-6.9L2.8 12l6.9-2.3L12 2.8Z" />
      </svg>
    ),
  },
  swift: {
    id: 'swift',
    label: 'iOS / Swift',
    category: 'mobile',
    render: () => (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.6 15.8c.7-2.2.3-5.2-1.8-7.6-1.1-1.3-2.5-2.2-3.9-2.8 1.6 2 2.2 4.5 1.4 6.6-2.4-1.5-5-3.8-7.1-6.2 1.3 2.5 3.1 4.9 5.3 6.9-2.4-.9-5-2.6-7.2-4.7 1.4 2.7 3.7 5.2 6.6 6.8-2.4.7-5 .5-7.4-.6 2.1 2.9 5.9 4.5 9.6 3.7 1.7-.4 3.2-.1 4.4.9.5.4 1.1-.1.9-.7-.2-.8-.5-1.5-.8-2.3Z" />
      </svg>
    ),
  },
  node: {
    id: 'node',
    label: 'Node.js',
    category: 'systems',
    render: () => (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" aria-hidden="true">
        <polygon points="12,3 19.8,7.5 19.8,16.5 12,21 4.2,16.5 4.2,7.5" />
        <path d="M9.2 15V9l5.6 6V9" strokeLinecap="round" />
      </svg>
    ),
  },
};

export const BRICK_ICON_LIST: BrickIconMeta[] = Object.values(BRICK_ICONS);
export { MORPH_SHAPES, type MorphShape } from './MorphBrickIcon';
