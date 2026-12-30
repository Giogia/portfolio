import { useState } from 'react';
import politecnicoLogo from '../../../assets/logos/Politecnico-2x.webp';
import jiaoTongLogo from '../../../assets/logos/JiaoTong-2x.webp';
import portraitUrl from '../../../assets/portrait.webp';
import { PALETTE_INDEX, TiledMediaCanvas } from '../../components/bricks';
import type { ProfileDataset } from '../../data/schema';
import { ToolsSection } from './ToolsSection';

const EDU_LOGOS: Record<string, { src: string; alt: string; tone: string }> = {
  'Politecnico di Milano': { src: politecnicoLogo, alt: 'Politecnico di Milano', tone: 'cobalt-ink' },
  'Shanghai Jiao Tong University': { src: jiaoTongLogo, alt: 'Shanghai Jiao Tong University', tone: 'crimson-core' },
};

interface AboutSectionProps {
  profile: ProfileDataset | null;
}

export function AboutSection({ profile }: AboutSectionProps) {
  const [revealed, setRevealed] = useState(false);

  return (
    <section className="ds-band" id="about" aria-label="About, education, and contact">
      <div className="pf-about-head">
        <div className="ds-band-label mono reveal pf-about-eyebrow">
          <span>(03) — About &amp; Contact</span>
          <span>{profile?.location ?? 'Milan, IT'}</span>
        </div>
        <h2 className="ds-display reveal pf-about-title" data-cursor="difference">
          Built to ship.
        </h2>
        <p className="ds-prose pf-about-lead reveal reveal-d1" data-cursor="lens">
          {profile?.seeking ??
            'Open to UX Engineer, Design Engineer, and Product SWE roles across Europe.'}
        </p>

        <button
          type="button"
          className={`pf-about-photo reveal reveal-d2${revealed ? ' is-revealed' : ''}`}
          aria-pressed={revealed}
          aria-label={revealed ? 'Show animated tiled portrait' : 'Reveal portrait photo'}
          onClick={() => setRevealed((r) => !r)}
          data-cursor="chip"
        >
          <img
            src={portraitUrl}
            alt="Portrait of Giovanni Tommasi"
            className="koto-photo-slot"
            style={{ objectPosition: 'center 20%' }}
            width={683}
            height={683}
            loading="lazy"
            decoding="async"
          />
          <span className="pf-about-photo__tiles" aria-hidden="true">
            <TiledMediaCanvas
              imageSrc={portraitUrl}
              playing={!revealed}
              paletteIndex={PALETTE_INDEX.cascade}
              tileSize={4}
              aspectRatio="1 / 1"
              calmBackground
              alt=""
            />
          </span>
        </button>
      </div>

      <ToolsSection />

      <div className="pf-edu-grid">
        {profile?.education.map((edu, idx) => {
          const logo = EDU_LOGOS[edu.school];
          return (
            <div
              key={edu.school}
              className={`type-band reveal${idx % 2 === 1 ? ' reveal-d1' : ''}`}
              style={{
                background: idx % 2 === 0 ? 'var(--paper-2)' : 'var(--tonal-1)',
                gap: 12,
              }}
              data-cursor="surface"
            >
              <div className="type-level__head mono" style={{ alignItems: 'center' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 16, color: 'var(--ink)' }}>
                  {logo && (
                    <span
                      className="tech-brick tech-brick--xl pf-brand-tile pf-brand-tile--uni"
                      style={{ background: `var(--brick-${logo.tone}-bg)` }}
                      aria-hidden="true"
                    >
                      <img src={logo.src} alt="" width={48} height={48} className="pf-brand-tile__img" loading="lazy" decoding="async" />
                    </span>
                  )}
                  {edu.school}
                </span>
                <span className="soft">{edu.period}</span>
              </div>
              <p className="pf-edu-degree">{edu.degree}</p>
              <p className="ds-prose">{edu.details}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}
