import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { BRICK_ICONS, TechBrick, type BrickIconId, type BrickTone } from '../../components/bricks';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';

interface StackBrickClusterProps {
  icons: readonly BrickIconId[];
  tones?: readonly BrickTone[];
  maxCount?: number;
  intervalMs?: number;
  staggerMs?: number;
  leading?: ReactNode;
  trailing?: ReactNode;
  ariaLabel?: string;
  className?: string;
}

export function StackBrickCluster({
  icons,
  tones,
  maxCount,
  intervalMs = 2800,
  staggerMs = 140,
  leading,
  trailing,
  ariaLabel,
  className = '',
}: StackBrickClusterProps) {
  const count = Math.min(icons.length, maxCount ?? icons.length);
  const [offsets, setOffsets] = useState<number[]>(() =>
    Array.from({ length: count }, (_, i) => i)
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  const hoveredRef = useRef(false);
  const waveTimersRef = useRef<number[]>([]);
  const isActive = useIsActiveInView(rootRef, count > 0 && icons.length > 1);

  useEffect(() => {
    setOffsets(Array.from({ length: count }, (_, i) => i));
  }, [count, icons.length]);

  useEffect(() => {
    if (!isActive || count <= 0 || icons.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const triggerWave = () => {
      if (hoveredRef.current) return;
      for (let slot = 0; slot < count; slot += 1) {
        const tId = window.setTimeout(() => {
          setOffsets((prev) =>
            prev.map((val, i) => (i === slot ? (val + 1) % icons.length : val))
          );
          waveTimersRef.current = waveTimersRef.current.filter((id) => id !== tId);
        }, slot * staggerMs);
        waveTimersRef.current.push(tId);
      }
    };

    const id = window.setInterval(triggerWave, intervalMs);
    return () => {
      window.clearInterval(id);
      waveTimersRef.current.forEach((tId) => window.clearTimeout(tId));
      waveTimersRef.current = [];
    };
  }, [isActive, count, icons.length, intervalMs, staggerMs]);

  return (
    <div
      ref={rootRef}
      className={`tile-cluster ${className}`.trim()}
      aria-label={ariaLabel ?? 'Project tools'}
      onMouseEnter={() => {
        hoveredRef.current = true;
      }}
      onMouseLeave={() => {
        hoveredRef.current = false;
      }}
    >
      {leading}
      {Array.from({ length: count }, (_, slot) => {
        const iconIdx = (offsets[slot] ?? slot) % icons.length;
        const iconId = icons[iconIdx];
        const tone = tones && tones.length > 0 ? tones[slot % tones.length] : BRICK_ICONS[iconId].tone;
        return (
          <Link
            key={slot}
            to={`/tiles?tile=${iconId}`}
            className="pf-brick-link"
            aria-label={`Inspect ${BRICK_ICONS[iconId].label} in Tiles`}
            title={`${BRICK_ICONS[iconId].label} — view in Tiles`}
            data-cursor="chip"
          >
            <TechBrick
              icon={iconId}
              tone={tone}
              size="sm"
              animateIcon
              animationSeed={slot}
              decorative
            />
          </Link>
        );
      })}
      {trailing}
    </div>
  );
}
