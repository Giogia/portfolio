import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BRICK_GROUPS,
  BRICK_ICONS,
  BRICK_ICON_LIST,
  TechBrick,
  type BrickGroup,
  type BrickIconId,
  type BrickIconMeta,
} from '../../components/bricks';
import { useIsActiveInView } from '../../hooks/useIsActiveInView';

const DEFAULT_SLOTS: readonly BrickIconId[] = [
  'typescript',
  'react',
  'antigravity',
  'webgl',
  'node',
  'github',
  'arduino',
  'premiere',
];

const SLOT_COUNT = DEFAULT_SLOTS.length;

const GROUP_LABELS = Object.fromEntries(
  BRICK_GROUPS.map((g) => [g.id, g.label])
) as Record<BrickGroup, string>;

const BRICKS_BY_GROUP = BRICK_ICON_LIST.reduce(
  (acc, item) => {
    (acc[item.group] ??= []).push(item);
    return acc;
  },
  {} as Record<BrickGroup, BrickIconMeta[]>
);

function pickRandom<T>(items: readonly T[]): T {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffleGroups() {
  const arr = [...BRICK_GROUPS.slice(0, SLOT_COUNT)];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function pickGroupSlots(current?: readonly BrickIconId[]): BrickIconId[] {
  return shuffleGroups().map((group, idx) => {
    const curr = current?.[idx];
    const fallback = BRICKS_BY_GROUP[group.id] ?? [];
    const pool = fallback.filter((item) => item.id !== curr);
    const choices = pool.length > 0 ? pool : fallback;
    return choices.length > 0 ? pickRandom(choices).id : DEFAULT_SLOTS[idx];
  });
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function ToolsSection() {
  const [slots, setSlots] = useState<BrickIconId[]>(() =>
    prefersReducedMotion() ? [...DEFAULT_SLOTS] : pickGroupSlots()
  );
  const rootRef = useRef<HTMLDivElement | null>(null);
  const slotsRef = useRef<BrickIconId[]>(slots);
  const hoveredRef = useRef(false);
  const timersRef = useRef<number[]>([]);
  const isActive = useIsActiveInView(rootRef);

  useEffect(() => {
    slotsRef.current = slots;
  }, [slots]);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    if (!isActive || prefersReducedMotion()) {
      clearTimers();
      return;
    }

    const triggerWave = () => {
      if (hoveredRef.current) return;
      clearTimers();
      const nextSlots = pickGroupSlots(slotsRef.current);
      nextSlots.forEach((nextId, idx) => {
        const tId = window.setTimeout(() => {
          setSlots((prev) => prev.map((curr, i) => (i === idx ? nextId : curr)));
          timersRef.current = timersRef.current.filter((id) => id !== tId);
        }, idx * 70);
        timersRef.current.push(tId);
      });
    };

    const id = window.setInterval(triggerWave, 3500);
    return () => {
      window.clearInterval(id);
      clearTimers();
    };
  }, [isActive, clearTimers]);

  return (
    <div ref={rootRef} className="pf-tools reveal" aria-label="Stack and tools">
      <div
        className="pf-tools-grid"
        onMouseEnter={() => {
          hoveredRef.current = true;
        }}
        onMouseLeave={() => {
          hoveredRef.current = false;
        }}
      >
        {slots.map((iconId, slotIdx) => {
          const tool = BRICK_ICONS[iconId];
          const groupLabel = GROUP_LABELS[tool.group] ?? tool.group;
          return (
            <Link
              key={slotIdx}
              to={`/tiles?tile=${tool.id}`}
              className="pf-tools-tile"
              aria-label={`Inspect ${tool.label} in Tiles`}
              data-cursor="chip"
            >
              <TechBrick
                icon={tool.id}
                tone={tool.tone}
                size="sm"
                animateIcon
                animationSeed={slotIdx}
                decorative
              />
              <span key={tool.id} className="pf-tools-tile__meta">
                <span className="pf-tools-tile__name">{tool.label}</span>
                <span className="pf-tools-tile__group mono">{groupLabel}</span>
              </span>
            </Link>
          );
        })}
      </div>

      <div className="pf-tools__more">
        <Link to="/tiles" className="mono pf-tools__link" data-cursor="link">
          Explore all {BRICK_ICON_LIST.length} tiles →
        </Link>
      </div>
    </div>
  );
}
