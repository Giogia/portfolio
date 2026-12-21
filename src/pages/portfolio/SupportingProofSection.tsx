import abbotLogo from '../../../assets/logos/Abbot.png';
import { BRICK_TRIADS, TechBrick, type BrickTone } from '../../components/bricks';
import type { ProfileDataset, ProjectEntry } from '../../data/schema';
import { AboutSection } from './AboutSection';

const PROOF_LOGO_TILES: Record<string, { src: string; alt: string; tone: string }> = {
  'abbot-avi-2018': { src: abbotLogo, alt: 'Abbot — AVI 2018', tone: 'petrol-teal' },
};

const PROOF_STACK_TONES: Record<string, readonly BrickTone[]> = {
  'video-manager': ['cobalt-ink', 'petrol-teal', 'cyan-pulse'],
  'abbot-avi-2018': ['obsidian', 'sun-amber', 'warm-tan'],
  'hash-code-2022': ['cobalt-ink', 'volt-lime'],
};

interface SupportingProofSectionProps {
  secondary: ProjectEntry[];
  archive: ProjectEntry[];
  profile: ProfileDataset | null;
}

export function SupportingProofSection({
  secondary,
  archive,
  profile,
}: SupportingProofSectionProps) {
  return (
    <>
      <section className="ds-band" id="proof" aria-label="Supporting proof and archive">
        <div className="ds-band-label mono">
          <span>(02) — Supporting Proof</span>
          <span>Media · Publications · Competitions</span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          Research &amp; shipped proof.
        </h2>

        <div className="work-list" style={{ marginTop: 32 }}>
          {secondary.map((item) => {
            const stackTones = PROOF_STACK_TONES[item.id] ?? BRICK_TRIADS[item.triad].tones;
            return (
              <div key={item.id} className="work-row reveal" data-cursor="row">
                <span className="work-row__year mono soft">{item.year}</span>
                <div style={{ display: 'grid', gap: 6, minWidth: 0 }}>
                  <span className="title">{item.title}</span>
                  <span className="ds-prose">{item.subtitle}</span>
                  <div className="pf-proof-links" style={{ marginTop: 4 }}>
                    {item.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="mono"
                        style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}
                        data-cursor="link"
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
                <div className="work-row__meta">
                  <span className="mono soft">{item.tags[0] ?? item.role}</span>
                  <span className="tile-cluster" aria-hidden="true">
                    {PROOF_LOGO_TILES[item.id] && (
                      <span
                        className="tech-brick tech-brick--sm pf-brand-tile"
                        style={{ background: `var(--brick-${PROOF_LOGO_TILES[item.id].tone}-bg)` }}
                        title={PROOF_LOGO_TILES[item.id].alt}
                      >
                        <img
                          src={PROOF_LOGO_TILES[item.id].src}
                          alt={PROOF_LOGO_TILES[item.id].alt}
                          className="pf-brand-tile__img pf-brand-tile__img--opaque"
                        />
                      </span>
                    )}
                    {item.brickIds.slice(0, 3).map((id, i) => (
                      <TechBrick
                        key={id}
                        icon={id}
                        tone={stackTones[i % stackTones.length]}
                        size="sm"
                        animateIcon
                        cycleIcons={item.brickIds}
                        cycleIndex={i}
                        cycleIntervalMs={2600 + i * 420}
                        decorative
                      />
                    ))}
                  </span>
                </div>
              </div>
            );
          })}
        </div>

        {archive.length > 0 && (
          <div style={{ marginTop: 72 }}>
            <div className="ds-band-label mono">
              <span>Archive — More on GitHub</span>
              <span>{archive.length} Repositories</span>
            </div>
            <div className="work-list">
              {archive.map((item) => (
                <div key={item.id} className="work-row reveal" data-cursor="row">
                  <span className="work-row__year mono soft">{item.year}</span>
                  <div style={{ display: 'grid', gap: 10, minWidth: 0 }}>
                    <span className="title">{item.title}</span>
                    <span className="ds-prose">{item.subtitle}</span>
                    {item.posterUrl && (
                      <div className="pf-archive-thumb">
                        <img
                          src={item.posterUrl}
                          alt={`${item.title} reconstruction poster`}
                          className="koto-photo-slot"
                          loading="lazy"
                        />
                      </div>
                    )}
                  </div>
                  <div className="pf-row-actions">
                    {item.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        className="btn ghost btn--sm"
                        data-cursor="action"
                        data-magnetic
                      >
                        {link.label} ↗
                      </a>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      <AboutSection profile={profile} />
    </>
  );
}
