import { useEffect, useState } from 'react';
import { BRICK_ICONS, type BrickIconId } from '../../components/bricks';

interface AnimatedFrameTileProps {
  logoSrc: string;
  logoAlt: string;
  logoTone: string;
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
  icons,
  iconTones,
  intervalMs = 2600,
}: AnimatedFrameTileProps) {
  const [step, setStep] = useState(0);
  const total = 1 + icons.length;

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(() => setStep((s) => s + 1), intervalMs);
    return () => window.clearInterval(id);
  }, [intervalMs]);

  const idx = step % total;
  const isLogo = idx === 0;
  const iconId = isLogo ? icons[0] : icons[idx - 1];
  const bgTone = isLogo ? logoTone : iconTones[(idx - 1) % iconTones.length];
  const enterClass = step > 0 ? ENTER_CLASSES[step % ENTER_CLASSES.length] : '';

  return (
    <span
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
            <img src={logoSrc} alt={logoAlt} className="pf-frame-tile__logo" />
          ) : (
            BRICK_ICONS[iconId].render()
          )}
        </span>
      </span>
    </span>
  );
}
