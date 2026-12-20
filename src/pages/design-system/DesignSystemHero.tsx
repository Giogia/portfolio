import { BrickWord, KineticBrickStage } from '../../components/bricks';

export function DesignSystemHero() {
  return (
    <header className="ds-hero" aria-label="Design system hero">
      <p className="mono soft">Portfolio · Working identity</p>

      <h1 className="ds-hero-title" data-cursor="difference">
        <BrickWord
          text="Design"
          mode="typewriter"
          hoverMode="wave"
          triad="aws-deployed"
          startDelayMs={140}
        />
        <br />
        <BrickWord
          text="system."
          mode="typewriter"
          hoverMode="wave"
          triad="earth-volt"
          startDelayMs={780}
        />
      </h1>

      <div className="ds-hero__split">
        <p className="ds-lead" data-cursor="lens">
          Foundations for a designer / product / software engineer portfolio — warm paper,
          near-black ink, wide editorial breath, and deterministic Tech Brick waves that turn motion
          and media into modular tiles.
        </p>

        <div>
          <KineticBrickStage
            pattern="staircase"
            triad="aws-deployed"
            unitPx={42}
            intervalMs={780}
          />
          <p className="mono soft" style={{ marginTop: 12 }}>
            Staircase wave · Click to step cascade
          </p>
        </div>
      </div>
    </header>
  );
}
