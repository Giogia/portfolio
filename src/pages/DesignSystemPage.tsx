import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { DesignSystemHero } from './design-system/DesignSystemHero';
import { ReactiveCursor } from './design-system/ReactiveCursor';
import { FoundationsSection } from './design-system/FoundationsSection';
import { TypeSpaceMaterialsSection } from './design-system/TypeSpaceMaterialsSection';
import { InteractionSection } from './design-system/InteractionSection';
import { LiveFramesSection } from './design-system/LiveFramesSection';
import './design-system/design-system.css';

const CURSOR_STORAGE_KEY = 'ds-cursor';

function getInitialCursor(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(CURSOR_STORAGE_KEY);
    return saved === null ? true : saved === '1';
  } catch {
    return true;
  }
}

export function DesignSystemPage() {
  const { theme, setTheme } = useTheme();
  const [cursorEnabled, setCursorEnabled] = useState<boolean>(getInitialCursor);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURSOR_STORAGE_KEY, cursorEnabled ? '1' : '0');
    } catch {
      // Ignore storage access errors.
    }
  }, [cursorEnabled]);

  useEffect(() => {
    if (
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const els = Array.from(document.querySelectorAll('.reveal'));
    const pending = els.filter((el) => el.getBoundingClientRect().top > window.innerHeight * 0.98);
    pending.forEach((el) => el.classList.add('reveal-pending'));

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px' }
    );

    pending.forEach((el) => observer.observe(el));
    return () => {
      observer.disconnect();
      pending.forEach((el) => el.classList.remove('reveal-pending'));
    };
  }, []);

  return (
    <>
      <ReactiveCursor enabled={cursorEnabled} />

      <nav className="glass-bar" role="toolbar" aria-label="Design system controls">
        <span className="mono soft">System</span>
        <div className="seg" role="group" aria-label="Navigation">
          <Link to="/" data-cursor="chip">
            Home
          </Link>
          <Link to="/design-system" aria-current="page" data-cursor="chip">
            System
          </Link>
        </div>
        <div className="seg" role="group" aria-label="Color theme">
          <button
            type="button"
            aria-pressed={theme === 'light'}
            onClick={() => setTheme('light')}
            data-cursor="chip"
          >
            Light
          </button>
          <button
            type="button"
            aria-pressed={theme === 'dark'}
            onClick={() => setTheme('dark')}
            data-cursor="chip"
          >
            Dark
          </button>
        </div>
        <div className="seg cursor-seg" role="group" aria-label="Custom cursor">
          <button
            type="button"
            aria-pressed={cursorEnabled}
            onClick={() => setCursorEnabled(true)}
            data-cursor="chip"
          >
            Cursor on
          </button>
          <button
            type="button"
            aria-pressed={!cursorEnabled}
            onClick={() => setCursorEnabled(false)}
            data-cursor="chip"
          >
            Cursor off
          </button>
        </div>
      </nav>

      <main className="ds-main">
        <div className="ds-wrap">
          <DesignSystemHero />
          <FoundationsSection />
          <TypeSpaceMaterialsSection />
          <InteractionSection />
          <LiveFramesSection />
        </div>
      </main>
    </>
  );
}
