import { useEffect, useMemo, useRef } from 'react';
import { PALETTE_INDEX, TiledMediaCanvas } from '../components/bricks';
import { preloadPortfolioData, usePortfolioData } from '../data/usePortfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { PortfolioHero } from './portfolio/PortfolioHero';
import { PrimaryProjectsSection } from './portfolio/PrimaryProjectsSection';
import { SupportingProofSection } from './portfolio/SupportingProofSection';
import './portfolio/portfolio.css';

if (typeof window !== 'undefined') {
  const p = window.location.pathname.replace(/\/+$/, '') || '/';
  const base = import.meta.env.BASE_URL.replace(/\/+$/, '') || '/';
  if (p === '/' || p === base) preloadPortfolioData();
}

const SECTION_IDS = ['work', 'proof', 'about'] as const;
export type PortfolioSectionId = (typeof SECTION_IDS)[number];

interface PortfolioPageProps {
  onShowBrandChange?: (show: boolean) => void;
  onActiveSectionChange?: (section: PortfolioSectionId | null) => void;
}

export function PortfolioPage({
  onShowBrandChange,
  onActiveSectionChange,
}: PortfolioPageProps) {
  const heroTitleRef = useRef<HTMLHeadingElement | null>(null);
  const { profile, projects, error } = usePortfolioData();

  useEffect(() => {
    if (!onActiveSectionChange) return;
    let rafId = 0;
    let lastSection: PortfolioSectionId | null | undefined;

    const emit = (next: PortfolioSectionId | null) => {
      if (next !== lastSection) {
        lastSection = next;
        onActiveSectionChange(next);
      }
    };

    const updateActive = () => {
      rafId = 0;
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        emit('about');
        return;
      }
      const threshold = window.innerHeight * 0.32;
      let current: PortfolioSectionId | null = null;
      for (const id of SECTION_IDS) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= threshold) {
          current = id;
        }
      }
      emit(current);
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
  }, [onActiveSectionChange]);

  useEffect(() => {
    const target = heroTitleRef.current;
    if (!onShowBrandChange || !target || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        onShowBrandChange(!entry.isIntersecting && entry.boundingClientRect.top < 64);
      },
      { rootMargin: '-64px 0px 0px 0px', threshold: 0 }
    );

    observer.observe(target);
    return () => observer.disconnect();
  }, [onShowBrandChange]);

  const allProjects = useMemo(() => projects?.projects ?? [], [projects]);
  const primary = useMemo(
    () => allProjects.filter((p) => (p.tier ?? 'primary') === 'primary'),
    [allProjects]
  );
  const secondary = useMemo(
    () => allProjects.filter((p) => p.tier === 'secondary'),
    [allProjects]
  );
  const archive = useMemo(
    () => allProjects.filter((p) => p.tier === 'archive'),
    [allProjects]
  );

  useScrollReveal(`${allProjects.length}:${Boolean(profile)}`);

  return (
    <main id="main-content" tabIndex={-1} className="ds-main pf-main">
      <div className="ds-wrap">
        <PortfolioHero profile={profile} titleRef={heroTitleRef} />
        {error && <p className="mono soft">{error}</p>}
        <PrimaryProjectsSection projects={primary} />
        <SupportingProofSection secondary={secondary} archive={archive} profile={profile} />

        <footer className="ds-footer">
          <div className="pf-footer__head reveal">
            <div className="ds-footer__text">
              <p className="mono">{profile?.name ?? 'Giovanni Tommasi'}</p>
              <p>
                {profile?.headline ?? 'UX Engineer · Design Engineer · Product Software Engineer'} ·{' '}
                {profile?.location ?? 'Milan, IT'}
              </p>
            </div>
            <div className="cta-row pf-footer__ctas">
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
                href={`${import.meta.env.BASE_URL}cv/Giovanni-Tommasi-CV.pdf`}
                target="_blank"
                rel="noreferrer"
                data-cursor="action"
                data-magnetic
              >
                CV
              </a>
              <a
                className="btn ghost interactive-pulse pf-social-btn"
                href={profile?.contact.github ?? 'https://github.com/Giogia'}
                target="_blank"
                rel="noreferrer"
                aria-label="GitHub"
                title="GitHub"
                data-cursor="action"
                data-magnetic
              >
                <svg className="pf-social-btn__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12" />
                </svg>
                <span className="pf-social-btn__label">GitHub</span>
              </a>
              <a
                className="btn ghost interactive-pulse pf-social-btn"
                href={profile?.contact.linkedin ?? 'https://www.linkedin.com/in/giovanni-tommasi/'}
                target="_blank"
                rel="noreferrer"
                aria-label="LinkedIn"
                title="LinkedIn"
                data-cursor="action"
                data-magnetic
              >
                <svg className="pf-social-btn__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
                </svg>
                <span className="pf-social-btn__label">LinkedIn</span>
              </a>
              <a
                className="btn ghost interactive-pulse pf-social-btn"
                href="https://www.instagram.com/giogia.s/"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                title="Instagram"
                data-cursor="action"
                data-magnetic
              >
                <svg className="pf-social-btn__icon" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
                </svg>
                <span className="pf-social-btn__label">Instagram</span>
              </a>
            </div>
          </div>
          <div className="ds-footer__banner reveal reveal-d1">
            <TiledMediaCanvas
              procedural="warped-wave"
              paletteIndex={PALETTE_INDEX['earth-volt']}
              tileSize={8}
              aspectRatio="24 / 5"
              alt="Animated Tech Brick wave banner"
            />
          </div>
        </footer>
      </div>
    </main>
  );
}
