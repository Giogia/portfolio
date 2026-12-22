import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import { TiledMediaCanvas } from '../components/bricks';
import { usePortfolioData } from '../data/usePortfolioData';
import { ReactiveCursor } from './design-system/ReactiveCursor';
import { PortfolioHero } from './portfolio/PortfolioHero';
import { PrimaryProjectsSection } from './portfolio/PrimaryProjectsSection';
import { SupportingProofSection } from './portfolio/SupportingProofSection';
import './design-system/design-system.css';
import './portfolio/portfolio.css';

const CURSOR_STORAGE_KEY = 'ds-cursor';
const SECTION_IDS = ['work', 'proof', 'about'] as const;
type SectionId = (typeof SECTION_IDS)[number];

function getInitialCursor(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(CURSOR_STORAGE_KEY);
    return saved === null ? true : saved === '1';
  } catch {
    return true;
  }
}

export function PortfolioPage() {
  const { theme, setTheme } = useTheme();
  const [cursorEnabled, setCursorEnabled] = useState<boolean>(getInitialCursor);
  const [showBrand, setShowBrand] = useState(false);
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const { profile, projects, error } = usePortfolioData();

  useEffect(() => {
    let rafId = 0;

    const updateActive = () => {
      rafId = 0;
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        setActiveSection('about');
        return;
      }
      const threshold = window.innerHeight * 0.32;
      let current: SectionId | null = null;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      setActiveSection(current);
    };

    const schedule = () => {
      if (!rafId) rafId = window.requestAnimationFrame(updateActive);
    };

    updateActive();
    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule, { passive: true });
    return () => {
      window.removeEventListener('scroll', schedule);
      window.removeEventListener('resize', schedule);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, []);

  useEffect(() => {
    const target = heroTitleRef.current;
    if (!target || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        setShowBrand(!entry.isIntersecting && entry.boundingClientRect.top < 64);
      },
      { rootMargin: '-64px 0px 0px 0px', threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURSOR_STORAGE_KEY, cursorEnabled ? '1' : '0');
    } catch {
      // Ignore storage access errors.
    }
  }, [cursorEnabled]);

  const allProjects = projects?.projects ?? [];
  const primary = allProjects.filter((p) => (p.tier ?? 'primary') === 'primary');
  const secondary = allProjects.filter((p) => p.tier === 'secondary');
  const archive = allProjects.filter((p) => p.tier === 'archive');

  return (
    <>
      <ReactiveCursor enabled={cursorEnabled} />

      <nav className="glass-bar pf-nav" role="toolbar" aria-label="Portfolio navigation">
        <div className={`pf-nav__left${showBrand ? ' is-visible' : ''}`}>
          <a
            href="#top"
            className="pf-nav__brand"
            aria-label="Giovanni Tommasi — back to top"
            tabIndex={showBrand ? 0 : -1}
            aria-hidden={!showBrand}
            onClick={(e) => {
              e.preventDefault();
              const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }}
            data-cursor="chip"
          >
            GT
          </a>
        </div>

        <div className="seg pf-nav__anchors" role="group" aria-label="Sections">
          <a
            href="#work"
            className={activeSection === 'work' ? 'is-active' : undefined}
            aria-current={activeSection === 'work' ? 'location' : undefined}
            data-cursor="chip"
          >
            Work
          </a>
          <a
            href="#proof"
            className={activeSection === 'proof' ? 'is-active' : undefined}
            aria-current={activeSection === 'proof' ? 'location' : undefined}
            data-cursor="chip"
          >
            Proof
          </a>
          <a
            href="#about"
            className={activeSection === 'about' ? 'is-active' : undefined}
            aria-current={activeSection === 'about' ? 'location' : undefined}
            data-cursor="chip"
          >
            About
          </a>
          <Link to="/design-system" data-cursor="chip">
            System
          </Link>
        </div>

        <div className="seg pf-nav__theme" role="group" aria-label="Color theme">
          <button
            type="button"
            className="seg-icon"
            aria-label="Light theme"
            title="Light theme"
            aria-pressed={theme === 'light'}
            onClick={() => setTheme('light')}
            data-cursor="chip"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
            </svg>
          </button>
          <button
            type="button"
            className="seg-icon"
            aria-label="Dark theme"
            title="Dark theme"
            aria-pressed={theme === 'dark'}
            onClick={() => setTheme('dark')}
            data-cursor="chip"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
            </svg>
          </button>
        </div>

        <div className="seg cursor-seg" role="group" aria-label="Custom cursor">
          <button
            type="button"
            aria-pressed={cursorEnabled}
            onClick={() => setCursorEnabled((c) => !c)}
            data-cursor="chip"
          >
            {cursorEnabled ? '● Cursor' : '○ Cursor'}
          </button>
        </div>
      </nav>

      <main className="ds-main pf-main">
        <div className="ds-wrap">
          <PortfolioHero profile={profile} titleRef={heroTitleRef} />
          {error && <p className="mono soft">{error}</p>}
          <PrimaryProjectsSection projects={primary} />
          <SupportingProofSection secondary={secondary} archive={archive} profile={profile} />

          <footer className="ds-footer">
            <div className="pf-footer__head">
              <div className="ds-footer__text">
                <p className="mono">{profile?.name ?? 'Giovanni Tommasi'}</p>
                <p>
                  {profile?.headline ?? 'UX Engineer · Design Engineer · Product Software Engineer'} ·{' '}
                  {profile?.location ?? 'Milan, IT'}
                </p>
              </div>
              <div className="cta-row">
                <a
                  className="btn interactive-pulse"
                  href={`mailto:${profile?.contact.email ?? 'giovannitommasi95@gmail.com'}`}
                  data-cursor="action"
                  data-magnetic
                >
                  Get in touch
                </a>
                <a
                  className="btn ghost interactive-pulse"
                  href="cv/Giovanni-Tommasi-CV.pdf"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="action"
                  data-magnetic
                >
                  CV PDF
                </a>
                <a
                  className="btn ghost interactive-pulse"
                  href="cv/Giovanni-Tommasi-CV.html"
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="action"
                  data-magnetic
                >
                  CV HTML
                </a>
                <a
                  className="btn ghost interactive-pulse"
                  href={profile?.contact.github ?? 'https://github.com/Giogia'}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="action"
                  data-magnetic
                >
                  GitHub
                </a>
                <a
                  className="btn ghost interactive-pulse"
                  href={profile?.contact.linkedin ?? 'https://www.linkedin.com/in/giovanni-tommasi/'}
                  target="_blank"
                  rel="noreferrer"
                  data-cursor="action"
                  data-magnetic
                >
                  LinkedIn
                </a>
              </div>
            </div>
            <div className="ds-footer__banner">
              <TiledMediaCanvas
                procedural="diagonal-wave"
                paletteIndex={0}
                tileSize={22}
                aspectRatio="24 / 5"
                alt="Animated Tech Brick wave banner"
              />
            </div>
          </footer>
        </div>
      </main>
    </>
  );
}
