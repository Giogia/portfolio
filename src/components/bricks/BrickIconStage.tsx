import { useEffect, useRef, useState } from 'react';
import { BRICK_ICONS, type BrickIconId } from './brickIcons';

export const BRICK_ANIMATIONS = [
  'from-right',
  'from-bottom',
  'from-left',
  'from-top',
  'iris-wipe',
  'flip-spin',
] as const;

export type BrickAnimationVariant = (typeof BRICK_ANIMATIONS)[number];

export interface BrickIconStageProps {
  icon: BrickIconId;
  animationSeed?: number;
}

interface StageState {
  current: BrickIconId;
  exiting: BrickIconId | null;
  seq: number;
  variant: BrickAnimationVariant;
}

export function BrickIconStage({ icon, animationSeed = 0 }: BrickIconStageProps) {
  const [stage, setStage] = useState<StageState>({
    current: icon,
    exiting: null,
    seq: 0,
    variant: BRICK_ANIMATIONS[animationSeed % BRICK_ANIMATIONS.length],
  });
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    if (icon === stage.current) return;

    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStage((prev) => ({ ...prev, current: icon, exiting: null, seq: prev.seq + 1 }));
      return;
    }

    setStage((prev) => {
      const nextSeq = prev.seq + 1;
      const variant = BRICK_ANIMATIONS[(nextSeq + animationSeed) % BRICK_ANIMATIONS.length];
      return { current: icon, exiting: prev.current, seq: nextSeq, variant };
    });

    timerRef.current = window.setTimeout(() => {
      setStage((prev) => (prev.exiting !== null ? { ...prev, exiting: null } : prev));
      timerRef.current = null;
    }, 420);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [icon, animationSeed]);

  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    []
  );

  const clearExiting = () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setStage((prev) => (prev.exiting !== null ? { ...prev, exiting: null } : prev));
  };

  return (
    <span className="tech-brick__stage" aria-hidden="true">
      {stage.exiting && (
        <span
          key={`exit-${stage.seq}`}
          className={`tech-brick__layer tech-brick__layer--exit-${stage.variant}`}
          onAnimationEnd={clearExiting}
        >
          {BRICK_ICONS[stage.exiting].render()}
        </span>
      )}
      <span
        key={`enter-${stage.seq}`}
        className={`tech-brick__layer ${
          stage.seq > 0 ? `tech-brick__layer--enter-${stage.variant}` : ''
        }`.trim()}
      >
        {BRICK_ICONS[stage.current].render()}
      </span>
    </span>
  );
}
