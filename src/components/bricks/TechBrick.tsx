import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { BRICK_ICONS, type BrickCategory, type BrickIconId } from './brickIcons';
import type { BrickTone } from './brickPalettes';
import { BrickIconStage } from './BrickIconStage';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';
import './bricks.css';

export type TechBrickSize = 'sm' | 'md' | 'lg' | 'xl' | 'inline';

export interface TechBrickProps {
  icon: BrickIconId;
  category?: BrickCategory;
  tone?: BrickTone;
  size?: TechBrickSize;
  label?: string;
  buttonLabel?: string;
  toggleable?: boolean;
  tabIndex?: number;
  active?: boolean;
  decorative?: boolean;
  animateIcon?: boolean;
  animationSeed?: number;
  cycleIcons?: readonly BrickIconId[];
  cycleIndex?: number;
  cycleOnHover?: boolean;
  cycleOnClick?: boolean;
  cycleIntervalMs?: number;
  onCycleChange?: (icon: BrickIconId, index: number) => void;
  onClick?: (icon: BrickIconId) => void;
  className?: string;
  style?: CSSProperties;
}

export function TechBrick({
  icon,
  category,
  tone,
  size = 'md',
  label,
  buttonLabel,
  toggleable = true,
  tabIndex,
  active = false,
  decorative = false,
  animateIcon = false,
  animationSeed = 0,
  cycleIcons,
  cycleIndex,
  cycleOnHover = false,
  cycleOnClick = false,
  cycleIntervalMs,
  onCycleChange,
  onClick,
  className = '',
  style,
}: TechBrickProps) {
  const [internalIndex, setInternalIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const brickRef = useRef<HTMLElement | null>(null);
  const onCycleChangeRef = useRef(onCycleChange);
  const hasCycle = Boolean(cycleIcons && cycleIcons.length > 0);
  const isActive = useIsActiveInView(
    brickRef,
    Boolean(hasCycle && cycleIntervalMs && cycleIntervalMs > 0)
  );

  useEffect(() => {
    onCycleChangeRef.current = onCycleChange;
  }, [onCycleChange]);

  const count = cycleIcons?.length ?? 1;
  const effectiveIndex = ((cycleIndex ?? 0) + internalIndex) % count;
  const activeIcon = hasCycle ? cycleIcons![effectiveIndex] : icon;

  const meta = BRICK_ICONS[activeIcon];
  const colorSlot = tone ?? category ?? meta.tone;
  const resolvedLabel = label ?? meta.label;
  const needsEdge = colorSlot === 'chalk' || colorSlot === 'obsidian';
  const useStage = animateIcon || hasCycle;

  const advanceCycle = () => {
    if (!hasCycle) return;
    setInternalIndex((prev) => prev + 1);
  };

  useEffect(() => {
    if (!hasCycle || internalIndex === 0) return;
    onCycleChangeRef.current?.(activeIcon, effectiveIndex);
  }, [hasCycle, internalIndex, activeIcon, effectiveIndex]);

  useEffect(() => {
    if (!isActive || !hasCycle || !cycleIntervalMs || cycleIntervalMs <= 0 || hovered) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const id = window.setInterval(advanceCycle, cycleIntervalMs);
    return () => window.clearInterval(id);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isActive, hasCycle, cycleIntervalMs, hovered, cycleIndex]);

  const brickStyle: CSSProperties = {
    background: `var(--brick-${colorSlot}-bg)`,
    color: `var(--brick-${colorSlot}-fg)`,
    ...style,
  };

  const isButton = Boolean(onClick) || (hasCycle && cycleOnClick);
  const classes = [
    'tech-brick',
    `tech-brick--${size}`,
    needsEdge ? 'tech-brick--edged' : '',
    isButton ? 'tech-brick--interactive' : '',
    active ? 'tech-brick--active' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = useStage ? (
    <BrickIconStage icon={activeIcon} animationSeed={animationSeed} />
  ) : (
    meta.render()
  );

  const hoverProps =
    (hasCycle && cycleOnHover) || cycleIntervalMs
      ? {
          onMouseEnter: () => {
            setHovered(true);
            if (hasCycle && cycleOnHover) advanceCycle();
          },
          onMouseLeave: () => setHovered(false),
        }
      : {};

  if (isButton) {
    return (
      <button
        ref={(el) => {
          brickRef.current = el;
        }}
        type="button"
        tabIndex={tabIndex}
        className={classes}
        style={brickStyle}
        onClick={() => {
          if (hasCycle && cycleOnClick) advanceCycle();
          onClick?.(activeIcon);
        }}
        aria-pressed={onClick && toggleable ? active : undefined}
        aria-label={
          buttonLabel ??
          (hasCycle && cycleOnClick && !onClick
            ? `Next tech logo (${resolvedLabel})`
            : `Filter by ${resolvedLabel}`)
        }
        title={resolvedLabel}
        data-cursor="chip"
        {...hoverProps}
      >
        {content}
      </button>
    );
  }

  return (
    <span
      ref={(el) => {
        brickRef.current = el;
      }}
      className={classes}
      style={brickStyle}
      role={decorative ? undefined : 'img'}
      aria-label={decorative ? undefined : resolvedLabel}
      aria-hidden={decorative ? true : undefined}
      title={decorative ? undefined : resolvedLabel}
      {...hoverProps}
    >
      {content}
    </span>
  );
}
