import { useEffect, useRef } from 'react';
import { TiledMediaCanvas } from '../components/bricks';
import { usePortfolioData } from '../data/usePortfolioData';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { PortfolioHero } from './portfolio/PortfolioHero';
import { PrimaryProjectsSection } from './portfolio/PrimaryProjectsSection';
import { SupportingProofSection } from './portfolio/SupportingProofSection';
import './portfolio/portfolio.css';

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

    const updateActive = () => {
      rafId = 0;
      const nearBottom =
        window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 40;
      if (nearBottom) {
        onActiveSectionChange('about');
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
      onActiveSectionChange(current);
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

  const allProjects = projects?.projects ?? [];
  const primary = allProjects.filter((p) => (p.tier ?? 'primary') === 'primary');
  const secondary = allProjects.filter((p) => p.tier === 'secondary');
  const archive = allProjects.filter((p) => p.tier === 'archive');

  useScrollReveal(`${allProjects.length}:${Boolean(profile)}`);

  return (
    <main className="ds-main pf-main">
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
          <div className="ds-footer__banner reveal reveal-d1">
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
  );
}
