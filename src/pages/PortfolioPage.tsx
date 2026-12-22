import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { TopNavBar } from '../components/TopNavBar';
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

      <TopNavBar
        ariaLabel="Portfolio navigation"
        navGroupLabel="Sections"
        showBrand={showBrand}
        cursorEnabled={cursorEnabled}
        onToggleCursor={() => setCursorEnabled((c) => !c)}
        navItems={
          <>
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
          </>
        }
      />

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
