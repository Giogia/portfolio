import { useEffect, useRef, useState } from 'react';
import { BRICK_ICONS, type BrickIconId } from '../../components/bricks';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';

interface AnimatedFrameTileProps {
  logoSrc: string;
  logoAlt: string;
  logoTone: string;
  darkLogo?: boolean;
  icons: readonly BrickIconId[];
  iconTones: readonly string[];
  intervalMs?: number;
}

const ENTER_CLASSES = [
  'tech-brick__layer--enter-from-right',
  'tech-brick__layer--enter-from-bottom',
  'tech-brick__layer--enter-from-left',
  'tech-brick__layer--enter-from-top',
] as const;

export function AnimatedFrameTile({
  logoSrc,
  logoAlt,
  logoTone,
  darkLogo = false,
  icons,
  iconTones,
  intervalMs = 2600,
}: AnimatedFrameTileProps) {
  const [step, setStep] = useState(0);
  const tileRef = useRef<HTMLSpanElement | null>(null);
  const isActive = useIsActiveInView(tileRef);
  const CYCLE_LEN = 5;

  useEffect(() => {
    if (!isActive) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => setStep((s) => s + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [isActive, intervalMs]);

  const showGuest = icons.length > 0 && step % CYCLE_LEN === 3;
  const isLogo = !showGuest;
  const guestIdx = Math.floor(step / CYCLE_LEN) % Math.max(icons.length, 1);
  const iconId = icons[guestIdx];
  const bgTone = isLogo ? logoTone : iconTones[guestIdx % iconTones.length];
  const enterClass = step > 0 ? ENTER_CLASSES[step % ENTER_CLASSES.length] : '';

  return (
    <span
      ref={tileRef}
      className="tech-brick tech-brick--sm pf-brand-tile pf-frame-tile"
      style={{
        background: `var(--brick-${bgTone}-bg)`,
        color: `var(--brick-${bgTone}-fg)`,
      }}
      title={isLogo ? logoAlt : BRICK_ICONS[iconId].label}
      aria-hidden="true"
    >
      <span className="tech-brick__stage">
        <span key={step} className={`tech-brick__layer ${enterClass}`.trim()}>
          {isLogo ? (
            <img
              src={logoSrc}
              alt={logoAlt}
              className={`pf-frame-tile__logo${darkLogo ? ' pf-frame-tile__logo--dark' : ''}`}
              loading="lazy"
              decoding="async"
            />
          ) : (
            BRICK_ICONS[iconId].render()
          )}
        </span>
      </span>
    </span>
  );
}
