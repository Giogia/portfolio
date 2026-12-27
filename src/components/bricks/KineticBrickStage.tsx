import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import { BRICK_ICONS, type BrickIconId } from './brickIcons';
import { BRICK_TRIADS, type BrickTriadId } from './brickPalettes';
import { BrickIconStage } from './BrickIconStage';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';
import './bricks.css';

export type KineticWavePattern = 'staircase' | 'conveyor-4x3' | 'harmonic-bar';

export interface KineticBrickStageProps {
  pattern?: KineticWavePattern;
  triad?: BrickTriadId;
  icons?: readonly BrickIconId[];
  intervalMs?: number;
  autoPlay?: boolean;
  unitPx?: number;
  className?: string;
}

const DEFAULT_ICONS: readonly BrickIconId[] = [
  'react', 'figma', 'webgl', 'typescript', 'python', 'swift',
  'vite', 'threejs', 'node', 'ai', 'css', 'javascript',
];

const STAIRCASE_SLOTS = [
  { x: 0, y: 2, span: 2, revealAt: 0 },
  { x: 2, y: 2, span: 2, revealAt: 1 },
  { x: 1, y: 1, span: 1, revealAt: 2 },
  { x: 2, y: 1, span: 1, revealAt: 3 },
  { x: 0.5, y: 0.5, span: 0.5, revealAt: 4 },
  { x: 2, y: 0.5, span: 0.5, revealAt: 5 },
] as const;

export function KineticBrickStage({
  pattern = 'staircase',
  triad = 'aws-deployed',
  icons = DEFAULT_ICONS,
  intervalMs = 1500,
  autoPlay = true,
  unitPx = 44,
  className = '',
}: KineticBrickStageProps) {
  const [waveTick, setWaveTick] = useState(3);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const isActive = useIsActiveInView(stageRef, autoPlay && intervalMs > 0);

  useEffect(() => {
    if (!isActive || !autoPlay || intervalMs <= 0) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const id = window.setInterval(() => setWaveTick((t) => t + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [isActive, autoPlay, intervalMs]);

  const tones = BRICK_TRIADS[triad].tones;
  const advance = () => setWaveTick((t) => t + 1);
  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      advance();
    }
  };

  if (pattern === 'conveyor-4x3') {
    const cols = 4;
    const rows = 3;
    const gap = Math.round(unitPx * 0.28);
    return (
      <div
        ref={stageRef}
        className={`kinetic-matrix ${className}`.trim()}
        style={{ gridTemplateColumns: `repeat(${cols}, ${unitPx}px)`, gap: `${gap}px` }}
        onClick={advance}
        role="button"
        tabIndex={0}
        onKeyDown={onKey}
        aria-label="4x3 wave conveyor Tech Brick matrix — click to advance wave"
        data-cursor="chip"
      >
        {Array.from({ length: rows * cols }, (_, idx) => {
          const r = Math.floor(idx / cols);
          const c = idx % cols;
          const shiftedRow = ((r - waveTick) % 6 + 6) % 6;
          const iconId = icons[(shiftedRow * cols + c) % icons.length];
          const tone = tones[(shiftedRow + c) % tones.length];
          return (
            <span
              key={idx}
              className="kinetic-matrix__cell"
              style={{
                width: unitPx,
                height: unitPx,
                background: `var(--brick-${tone}-bg)`,
                color: `var(--brick-${tone}-fg)`,
                transitionDelay: `${r * 75 + c * 35}ms`,
              }}
              title={BRICK_ICONS[iconId].label}
            >
              <BrickIconStage icon={iconId} animationSeed={1} />
            </span>
          );
        })}
      </div>
    );
  }

  if (pattern === 'harmonic-bar') {
    const spans = [1, 1.8, 2.8] as const;
    const maxTileHeight = Math.ceil(unitPx * 2.8 * 1.14);
    return (
      <div
        ref={stageRef}
        className={`kinetic-harmonic ${className}`.trim()}
        style={{ minHeight: maxTileHeight }}
        onClick={advance}
        role="button"
        tabIndex={0}
        onKeyDown={onKey}
        aria-label="Harmonic ascending wave bricks — click to ripple"
        data-cursor="chip"
      >
        {spans.map((baseSpan, idx) => {
          const activeWave = waveTick % 3 === idx;
          const size = Math.round(unitPx * (activeWave ? baseSpan * 1.14 : baseSpan));
          const iconId = icons[(waveTick + idx) % icons.length];
          const tone = tones[(waveTick + idx) % tones.length];
          return (
            <span
              key={idx}
              className="kinetic-harmonic__tile"
              style={{
                width: size,
                height: size,
                background: `var(--brick-${tone}-bg)`,
                color: `var(--brick-${tone}-fg)`,
                transitionDelay: `${idx * 95}ms`,
              }}
              title={BRICK_ICONS[iconId].label}
            >
              <BrickIconStage icon={iconId} animationSeed={idx} />
            </span>
          );
        })}
      </div>
    );
  }

  const phase = waveTick % 8;
  return (
    <div
      ref={stageRef}
      className={`kinetic-stage ${className}`.trim()}
      style={{ width: unitPx * 4, height: unitPx * 4 }}
      onClick={advance}
      role="button"
      tabIndex={0}
      onKeyDown={onKey}
      aria-label="Architectural staircase wave Tech Bricks — click to step wave"
      data-cursor="chip"
    >
      {STAIRCASE_SLOTS.map((slot, idx) => {
        const cycleNum = Math.floor(waveTick / 8);
        const visible = idx === 0 || (phase >= slot.revealAt && phase < 7);
        const sizePx = slot.span * unitPx;
        const tone = tones[(idx + cycleNum) % tones.length];
        const iconId = icons[(cycleNum * 3 + idx) % icons.length];
        const style: CSSProperties = {
          width: sizePx,
          height: sizePx,
          transform: `translate3d(${slot.x * unitPx}px, ${slot.y * unitPx}px, 0) scale(${visible ? 1 : 0})`,
          opacity: visible ? 1 : 0,
          transformOrigin: idx % 2 === 0 ? 'bottom left' : 'bottom right',
          transitionDelay: `${idx * 55}ms`,
          background: `var(--brick-${tone}-bg)`,
          color: `var(--brick-${tone}-fg)`,
        };
        return (
          <span key={idx} className="kinetic-stage__tile" style={style} title={BRICK_ICONS[iconId].label}>
            <BrickIconStage icon={iconId} animationSeed={idx} />
          </span>
        );
      })}
    </div>
  );
}
