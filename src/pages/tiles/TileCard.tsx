import type { CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { TechBrick, type BrickIconId, type BrickIconMeta } from '../../components/bricks';
import {
  BRICK_DESCRIPTIONS,
  BRICK_USAGE_LINKS,
} from '../../components/bricks/brickDescriptions';

interface TileCardProps {
  item: BrickIconMeta;
  groupLabel: string;
  isSelected: boolean;
  revealClass?: string;
  onSelect: (id: BrickIconId) => void;
  onHoverStart: (id: BrickIconId) => void;
  onHoverEnd: (id: BrickIconId) => void;
}

export function TileCard({
  item,
  groupLabel,
  isSelected,
  revealClass = '',
  onSelect,
  onHoverStart,
  onHoverEnd,
}: TileCardProps) {
  return (
    <article
      id={`tile-${item.id}`}
      className={`tiles-card-wrap reveal ${revealClass}${isSelected ? ' is-active' : ''}`.trim()}
      onMouseEnter={() => onHoverStart(item.id)}
      onMouseLeave={() => onHoverEnd(item.id)}
    >
      <div className={`tiles-card${isSelected ? ' is-active' : ''}`}>
        <div
          role="button"
          tabIndex={0}
          aria-expanded={isSelected}
          className="tiles-card__head"
          onClick={() => onSelect(item.id)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              onSelect(item.id);
            }
          }}
          data-cursor="chip"
        >
          <span className="tiles-card__brick">
            <TechBrick icon={item.id} tone={item.tone} size="md" decorative />
          </span>
          <div className="tiles-card__info">
            <span className="tiles-card__name">{item.label}</span>
            <span className="mono soft tiles-card__meta">{item.category}</span>
          </div>
          <span className="tiles-card__chevron" aria-hidden="true">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="square"
            >
              <path d="M12 5v14M5 12h14" />
            </svg>
          </span>
        </div>

        <div className="tiles-card__expand" aria-hidden={!isSelected}>
          <div className="tiles-card__expand-inner">
            <div className="tiles-card__expand-content">
              <div className="mono tiles-spotlight__meta">
                <span>Group · {groupLabel}</span>
                <span>Category · {item.category}</span>
              </div>

              <div className="tiles-card__exp">
                <p className="mono tiles-spotlight__exp-label">Where I used it</p>
                <p className="ds-prose tiles-spotlight__desc">{BRICK_DESCRIPTIONS[item.id]}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="tiles-card__outside-expand" aria-hidden={!isSelected}>
        <div className="tiles-card__expand-inner">
          <div className="tiles-card__links">
            <a
              href={item.url}
              target="_blank"
              rel="noreferrer"
              tabIndex={isSelected ? undefined : -1}
              className="btn btn--sm tiles-ref-btn"
              onClick={(e) => e.stopPropagation()}
              data-cursor="action"
            >
              Visit {item.label} ↗
            </a>
            {BRICK_USAGE_LINKS[item.id].map((ref, idx) =>
              ref.internal ? (
                <Link
                  key={ref.url}
                  to={ref.url}
                  tabIndex={isSelected ? undefined : -1}
                  className={`btn ghost btn--sm tiles-ref-btn${isSelected ? ' tiles-outside-link' : ''}`}
                  style={{ '--link-i': idx } as CSSProperties}
                  onClick={(e) => e.stopPropagation()}
                  data-cursor="action"
                >
                  {ref.label}
                </Link>
              ) : (
                <a
                  key={ref.url}
                  href={ref.url}
                  target="_blank"
                  rel="noreferrer"
                  tabIndex={isSelected ? undefined : -1}
                  className={`btn ghost btn--sm tiles-ref-btn${isSelected ? ' tiles-outside-link' : ''}`}
                  style={{ '--link-i': idx } as CSSProperties}
                  onClick={(e) => e.stopPropagation()}
                  data-cursor="action"
                >
                  {ref.label} ↗
                </a>
              )
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
