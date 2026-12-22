import { useEffect, useRef, useState, type ReactNode } from 'react';
import { TechBrick, type BrickIconId, type BrickTone } from '../../components/bricks';

interface StackBrickClusterProps {
  icons: readonly BrickIconId[];
  tones: readonly BrickTone[];
  maxCount?: number;
  intervalMs?: number;
  staggerMs?: number;
  leading?: ReactNode;
  trailing?: ReactNode;
  ariaLabel?: string;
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
}: StackBrickClusterProps) {
  const count = Math.min(icons.length, maxCount ?? icons.length);
  const [offsets, setOffsets] = useState<number[]>(() =>
    Array.from({ length: count }, (_, i) => i)
  );
  const hoveredRef = useRef(false);
  const waveTimersRef = useRef<number[]>([]);

  useEffect(() => {
    setOffsets(Array.from({ length: count }, (_, i) => i));
  }, [count, icons.length]);

  useEffect(() => {
    if (count <= 0 || icons.length <= 1) return;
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
  }, [count, icons.length, intervalMs, staggerMs]);

  return (
    <div
      className="tile-cluster"
      aria-label={ariaLabel}
      aria-hidden={ariaLabel ? undefined : true}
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
        return (
          <TechBrick
            key={slot}
            icon={icons[iconIdx]}
            tone={tones[slot % tones.length]}
            size="sm"
            animateIcon
            animationSeed={slot}
            decorative
          />
        );
      })}
      {trailing}
    </div>
  );
}
