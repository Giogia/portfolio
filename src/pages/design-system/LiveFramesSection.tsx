import { useState } from 'react';
import {
  BrickWord,
  PALETTE_INDEX,
  TechBrick,
  TiledMediaCanvas,
  type BrickIconId,
} from '../../components/bricks';

const FANKEE_URL =
  'https://fankee.com/library?trackId=0dbd1dd4-d08f-4b97-98b8-3dc0f2d03070&search=Spaces';
const MIA_DS_URL = 'https://mia-platform.github.io/design-system/';

const FANKEE_ICONS: readonly BrickIconId[] = ['react', 'typescript', 'figma', 'css'];
const MIA_ICONS: readonly BrickIconId[] = ['figma', 'css', 'react', 'vite'];

export function LiveFramesSection() {
  const [phoneError, setPhoneError] = useState(false);
  const [desktopError, setDesktopError] = useState(false);

  return (
    <>
      <section className="ds-band" id="embeds">
        <div className="ds-band-label mono">
          <span>(12) — Live frames</span>
          <span>
            Mobile<span className="desktop-only"> · Desktop</span>
          </span>
        </div>
        <h2 className="ds-display reveal" data-cursor="difference">
          <BrickWord text="Real product chrome." mode="typewriter" hoverMode="wave" triad="earth-volt" />
        </h2>
        <p className="ds-prose reveal reveal-d1" data-cursor="lens">
          One desktop and one mobile viewport against live work — Mia Platform design system on
          desktop, a public Fankee library track on mobile.
        </p>

        <div className="embed-stack reveal">
          <div className="device phone">
            <div className="device-chrome">
              <TechBrick
                icon={FANKEE_ICONS[0]}
                size="sm"
                animateIcon
                cycleIcons={FANKEE_ICONS}
                cycleIndex={0}
                cycleIntervalMs={2400}
                decorative
              />
              <a className="url" href={FANKEE_URL} target="_blank" rel="noreferrer">
                fankee.com/library
              </a>
            </div>
            <div className="phone-screen">
              {!phoneError ? (
                <iframe
                  title="Fankee — Spaces track"
                  src={FANKEE_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  onError={() => setPhoneError(true)}
                />
              ) : (
                <div className="embed-fallback">
                  <span className="mono">Embed blocked</span>
                  <span>If the host blocks framing, open the track directly.</span>
                  <a href={FANKEE_URL} target="_blank" rel="noreferrer">
                    Open Fankee — Spaces track ↗
                  </a>
                </div>
              )}
            </div>
          </div>

          <div className="device desktop">
            <div className="device-chrome">
              <TechBrick
                icon={MIA_ICONS[0]}
                size="sm"
                animateIcon
                cycleIcons={MIA_ICONS}
                cycleIndex={0}
                cycleIntervalMs={2600}
                decorative
              />
              <a className="url" href={MIA_DS_URL} target="_blank" rel="noreferrer">
                mia-platform.github.io/design-system
              </a>
            </div>
            <div className="device-stage">
              {!desktopError ? (
                <iframe
                  title="Mia Platform design system — desktop preview"
                  src={MIA_DS_URL}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  onError={() => setDesktopError(true)}
                />
              ) : (
                <div className="embed-fallback">
                  <span className="mono">Embed blocked</span>
                  <span>This host refuses iframes (X-Frame-Options / CSP).</span>
                  <a href={MIA_DS_URL} target="_blank" rel="noreferrer">
                    Open Mia DS ↗
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <footer className="ds-footer reveal">
        <div className="ds-footer__text">
          <p className="mono">Design system</p>
          <p>
            Tokens, materials, kinetic Tech Bricks, and monochrome starter shells for Giovanni
            Tommasi’s portfolio identity.
          </p>
        </div>
        <div className="ds-footer__banner">
          <TiledMediaCanvas
            procedural="diagonal-wave"
            paletteIndex={PALETTE_INDEX.cascade}
            tileSize={22}
            aspectRatio="24 / 5"
            alt="Animated Tech Brick wave banner"
          />
        </div>
      </footer>
    </>
  );
}
