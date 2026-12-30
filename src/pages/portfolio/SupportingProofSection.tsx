import abbotLogo from '../../../assets/logos/Abbot.webp';
import {
  KineticBrickStage,
  TiledMediaCanvas,
  type TiledProceduralScene,
} from '../../components/bricks';
import type { ProfileDataset, ProjectEntry } from '../../data/schema';
import { AboutSection } from './AboutSection';
import { StackBrickCluster } from './StackBrickCluster';

const ARCHIVE_VISUALS: Record<
  string,
  { scene?: TiledProceduralScene; imageSrc?: string; paletteIndex: number; tileSize: number; spread?: number }
> = {
  'rag-chatbot-eloquent-ai': { scene: 'rag-chat', paletteIndex: 4, tileSize: 8 },
  'video-manager': { scene: 'video-timeline', paletteIndex: 1, tileSize: 8 },
};

const PROOF_LOGO_TILES: Record<string, { src: string; alt: string; tone: string }> = {
  'abbot-avi-2018': { src: abbotLogo, alt: 'Abbot — AVI 2018', tone: 'petrol-teal' },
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
  const githubReposUrl = `${(profile?.contact.github ?? 'https://github.com/Giogia').replace(/\/+$/, '')}?tab=repositories&q=&type=&language=&sort=stargazers`;

  return (
    <>
      <section className="ds-band" id="proof" aria-label="Supporting proof and archive">
        <div className="pf-proof-wave reveal">
          <KineticBrickStage
            pattern="harmonic-bar"
            triad="aws-deployed"
            unitPx={22}
            intervalMs={1400}
          />
        </div>
        <div className="ds-band-label mono reveal">
          <span>(02) — Supporting Proof</span>
          <span>Competitions · Publications · Open Source</span>
        </div>
        <h2 className="ds-display reveal reveal-d1" data-cursor="difference">
          Research &amp; shipped proof.
        </h2>

        <div className="work-list" style={{ marginTop: 32 }}>
          {secondary.map((item, idx) => (
              <div
                key={item.id}
                className={`work-row pf-proof-row reveal${idx % 2 === 1 ? ' reveal-d1' : ''}`}
                data-cursor="row"
              >
                <span className="work-row__year mono soft pf-proof-row__year">{item.year}</span>
                <span className="mono soft pf-proof-row__tag">{item.tags[0] ?? item.role}</span>
                <div className="pf-proof-row__body">
                  <span className="title">{item.title}</span>
                  <span className="ds-prose">{item.subtitle}</span>
                </div>
                <div className="pf-proof-links pf-proof-row__links">
                  {item.links.map((link) => (
                    <a
                      key={link.url}
                      href={link.url}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={`${link.label} — ${item.title}`}
                      className="mono"
                      style={{ textDecoration: 'underline', textUnderlineOffset: 3 }}
                      data-cursor="link"
                    >
                      {link.label} ↗
                    </a>
                  ))}
                </div>
                <div className="pf-proof-row__tiles">
                  <StackBrickCluster
                    icons={item.brickIds}
                    maxCount={3}
                    intervalMs={2900 + idx * 340}
                    leading={
                      PROOF_LOGO_TILES[item.id] && (
                        <span
                          className="tech-brick tech-brick--sm pf-brand-tile"
                          style={{ background: `var(--brick-${PROOF_LOGO_TILES[item.id].tone}-bg)` }}
                          title={PROOF_LOGO_TILES[item.id].alt}
                        >
                          <img
                            src={PROOF_LOGO_TILES[item.id].src}
                            alt={PROOF_LOGO_TILES[item.id].alt}
                            width={32}
                            height={32}
                            className="pf-brand-tile__img pf-brand-tile__img--opaque"
                            loading="lazy"
                            decoding="async"
                          />
                        </span>
                      )
                    }
                  />
                </div>
              </div>
          ))}
        </div>

        {archive.length > 0 && (
          <div style={{ marginTop: 72 }}>
            <div className="ds-band-label mono reveal">
              <span>Archive</span>
              <a
                href={githubReposUrl}
                target="_blank"
                rel="noreferrer"
                className="pf-band-link"
                data-cursor="link"
              >
                More on GitHub
              </a>
            </div>
            <div className="work-list">
              {archive.map((item, idx) => (
                <div
                  key={item.id}
                  className={`work-row pf-archive-row reveal${idx % 3 === 1 ? ' reveal-d1' : idx % 3 === 2 ? ' reveal-d2' : ''}`}
                  data-cursor="row"
                >
                  {item.brickIds.length > 0 && (
                    <div className="pf-archive-row__tiles">
                      <StackBrickCluster
                        icons={item.brickIds}
                        intervalMs={3000 + idx * 340}
                      />
                    </div>
                  )}
                  <span className="work-row__year mono soft pf-archive-row__year">
                    {item.year}
                  </span>
                  <div className="pf-archive-row__body">
                    <span className="title">{item.title}</span>
                    <span className="ds-prose">{item.subtitle}</span>
                  </div>
                  {(ARCHIVE_VISUALS[item.id] || item.posterUrl) && (
                    <div
                      className={`pf-archive-thumb pf-archive-row__thumb${ARCHIVE_VISUALS[item.id] ? '' : ' pf-archive-thumb--scroll'}`}
                      {...(ARCHIVE_VISUALS[item.id]
                        ? {}
                        : {
                            tabIndex: 0,
                            role: 'region',
                            'aria-label': `${item.title} poster — scroll to view`,
                          })}
                    >
                      {ARCHIVE_VISUALS[item.id] ? (
                        <TiledMediaCanvas
                          icons={item.brickIds}
                          imageSrc={ARCHIVE_VISUALS[item.id].imageSrc}
                          procedural={ARCHIVE_VISUALS[item.id].scene}
                          paletteIndex={ARCHIVE_VISUALS[item.id].paletteIndex}
                          spread={ARCHIVE_VISUALS[item.id].spread}
                          tileSize={ARCHIVE_VISUALS[item.id].tileSize}
                          aspectRatio="16 / 10"
                          alt={`${item.title} animated Tech Brick preview`}
                        />
                      ) : (
                        <img
                          src={item.posterUrl}
                          alt={`${item.title} reconstruction poster`}
                          className="pf-archive-poster"
                          loading="lazy"
                          decoding="async"
                        />
                      )}
                    </div>
                  )}
                  <div className="pf-row-actions pf-archive-row__actions">
                    {item.links.map((link) => (
                      <a
                        key={link.url}
                        href={link.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`${link.label} — ${item.title}`}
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
            <div className="pf-archive-more reveal reveal-d1">
              <a
                href={githubReposUrl}
                target="_blank"
                rel="noreferrer"
                className="btn ghost"
                data-cursor="action"
                data-magnetic
              >
                View more on GitHub
              </a>
            </div>
          </div>
        )}
      </section>

      <AboutSection profile={profile} />
    </>
  );
}
