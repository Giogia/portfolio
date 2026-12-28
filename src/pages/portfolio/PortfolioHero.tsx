import type { CSSProperties, RefObject } from 'react';
import { BrickWord } from '../../components/bricks';
import type { ProfileDataset } from '../../data/schema';
import { HeroPortraitStage } from './HeroPortraitStage';

interface PortfolioHeroProps {
  profile: ProfileDataset | null;
  titleRef?: RefObject<HTMLHeadingElement | null>;
}

export function PortfolioHero({ profile, titleRef }: PortfolioHeroProps) {
  const email = profile?.contact.email ?? 'giovannitommasi95@gmail.com';
  const linkedin = profile?.contact.linkedin ?? 'https://www.linkedin.com/in/giovanni-tommasi/';

  return (
    <header className="ds-hero pf-hero" id="top" aria-label="Portfolio hero">
      <p
        className="mono soft pf-hero-in"
        style={{ '--pf-in-delay': '0ms' } as CSSProperties}
      >
        {profile?.heroEyebrow ?? 'Design & UX Engineer · Milan, IT'}
      </p>

      <h1 ref={titleRef} className="ds-hero-title pf-hero-title" data-cursor="difference">
        <BrickWord
          text="Giovanni"
          mode="typewriter"
          hoverMode="wave"
          triad="aws-deployed"
          startDelayMs={140}
        />
        <br />
        <BrickWord
          text="Tommasi."
          mode="typewriter"
          hoverMode="wave"
          triad="earth-volt"
          startDelayMs={680}
        />
      </h1>

      <div className="ds-hero__split pf-hero__split">
        <div className="pf-hero__bio">
          <p
            className="ds-prose pf-hero__copy pf-hero-in"
            style={{ '--pf-in-delay': '80ms' } as CSSProperties}
            data-cursor="lens"
          >
            {profile?.heroHook ??
              'Design & Product Engineer building scalable UI systems and media-rich web experiences.'}
          </p>
          <p
            className="ds-prose pf-hero__copy pf-hero-in"
            style={{ '--pf-in-delay': '140ms' } as CSSProperties}
            data-cursor="lens"
          >
            {profile?.heroProof ??
              "Building web and native mobile at Fankee · Former maintainer of Mia-Platform's open-source design system · Background in interactive graphics & computer vision."}
          </p>
        </div>

        <div className="pf-hero__right">
          <div
            className="pf-hero__stage-wrap pf-hero-in"
            style={{ '--pf-in-delay': '100ms' } as CSSProperties}
          >
            <HeroPortraitStage />
          </div>

          <div
            className="cta-row pf-hero__ctas pf-hero-in"
            style={{ '--pf-in-delay': '180ms' } as CSSProperties}
          >
            <a
              className="btn interactive-pulse"
              href="#work"
              data-cursor="action"
              data-magnetic
            >
              Selected work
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
              className="btn ghost interactive-pulse pf-hero__github-btn"
              href={profile?.contact.github ?? 'https://github.com/Giogia'}
              target="_blank"
              rel="noreferrer"
              aria-label="GitHub"
              data-cursor="action"
              data-magnetic
            >
              <span className="pf-github-label">GitHub</span>
              <svg
                className="pf-github-icon"
                viewBox="0 0 24 24"
                fill="currentColor"
                aria-hidden="true"
              >
                <path d="M12 2C6.48 2 2 6.58 2 12.23c0 4.52 2.87 8.35 6.84 9.7.5.1.68-.22.68-.49 0-.24-.01-.88-.01-1.72-2.78.62-3.37-1.37-3.37-1.37-.45-1.18-1.11-1.5-1.11-1.5-.91-.64.07-.62.07-.62 1 .07 1.53 1.06 1.53 1.06.89 1.57 2.34 1.12 2.91.85.09-.66.35-1.12.63-1.38-2.22-.26-4.56-1.14-4.56-5.06 0-1.12.39-2.03 1.03-2.75-.1-.26-.45-1.3.1-2.71 0 0 .84-.28 2.75 1.05A9.38 9.38 0 0 1 12 6.84c.85 0 1.7.12 2.5.35 1.91-1.33 2.75-1.05 2.75-1.05.55 1.41.2 2.45.1 2.71.64.72 1.03 1.63 1.03 2.75 0 3.93-2.34 4.8-4.57 5.05.36.32.68.94.68 1.9 0 1.37-.01 2.48-.01 2.82 0 .27.18.6.69.49A10.22 10.22 0 0 0 22 12.23C22 6.58 17.52 2 12 2Z" />
              </svg>
            </a>
          </div>

          <div
            className="pf-hero__contact mono soft pf-hero-in"
            style={{ '--pf-in-delay': '240ms' } as CSSProperties}
          >
            <a href={`mailto:${email}`} data-cursor="link">
              Email
            </a>
            <a href={linkedin} target="_blank" rel="noreferrer" data-cursor="link">
              LinkedIn ↗
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
