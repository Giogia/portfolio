import { useEffect, useMemo, useState, type CSSProperties } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BRICK_GROUPS,
  BRICK_ICONS,
  BRICK_ICON_LIST,
  KineticBrickStage,
  TechBrick,
  type BrickGroup,
  type BrickIconId,
} from '../components/bricks';
import {
  BRICK_DESCRIPTIONS,
  BRICK_USAGE_LINKS,
} from '../components/bricks/brickDescriptions';
import { useScrollReveal } from '../hooks/useScrollReveal';
import { TileCard } from './tiles/TileCard';
import './tiles/tiles.css';

export function TilesPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const rawTile = searchParams.get('tile');
  const paramTile =
    rawTile && rawTile in BRICK_ICONS ? (rawTile as BrickIconId) : null;

  const [groupFilter, setGroupFilter] = useState<BrickGroup | 'all'>('all');
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<BrickIconId | null>(paramTile);
  const [hoveredId, setHoveredId] = useState<BrickIconId | null>(null);
  const [previewHovered, setPreviewHovered] = useState(false);
  const [cycleIdx, setCycleIdx] = useState(0);

  useEffect(() => {
    if (!paramTile) return;
    setGroupFilter('all');
    setQuery('');
    setSelectedId(paramTile);

    const tId = window.setTimeout(() => {
      const el = document.getElementById(`tile-${paramTile}`);
      if (!el) return;
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
    }, 80);
    return () => window.clearTimeout(tId);
  }, [paramTile]);

  useEffect(() => {
    if (selectedId === null && searchParams.has('tile')) {
      setSearchParams({}, { replace: true });
    }
  }, [selectedId, searchParams, setSearchParams]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return BRICK_ICON_LIST.filter((item) => {
      if (groupFilter !== 'all' && item.group !== groupFilter) return false;
      if (!q) return true;
      return (
        item.label.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q) ||
        item.group.toLowerCase().includes(q) ||
        BRICK_DESCRIPTIONS[item.id].toLowerCase().includes(q) ||
        item.id.toLowerCase().includes(q)
      );
    });
  }, [groupFilter, query]);

  const activeList = filtered.length > 0 ? filtered : BRICK_ICON_LIST;

  useEffect(() => {
    setCycleIdx(0);
    setHoveredId(null);
    setSelectedId((prev) =>
      prev && filtered.some((item) => item.id === prev) ? prev : null
    );
  }, [groupFilter, query, filtered]);

  useEffect(() => {
    if (selectedId !== null || hoveredId !== null || previewHovered || activeList.length <= 1) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const id = window.setInterval(() => {
      if (!document.hidden) {
        setCycleIdx((prev) => (prev + 1) % activeList.length);
      }
    }, 2200);
    return () => window.clearInterval(id);
  }, [selectedId, hoveredId, previewHovered, activeList.length]);

  const previewId = selectedId ?? hoveredId;
  const matchedIdx =
    previewId !== null ? activeList.findIndex((item) => item.id === previewId) : -1;
  const activeIdx = matchedIdx >= 0 ? matchedIdx : cycleIdx % activeList.length;
  const activeItem = activeList[activeIdx];
  const activeGroupLabel =
    BRICK_GROUPS.find((g) => g.id === activeItem.group)?.label ?? activeItem.group;

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      if (e.key === 'Escape') {
        setSelectedId(null);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        const nextIdx = (activeIdx + 1) % activeList.length;
        setSelectedId(activeList[nextIdx].id);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const nextIdx = (activeIdx - 1 + activeList.length) % activeList.length;
        setSelectedId(activeList[nextIdx].id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeIdx, activeList]);

  useEffect(() => {
    if (selectedId === null) return;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest('.tiles-card-wrap, .tiles-card, .tiles-spotlight-wrap, .tiles-controls, .glass-bar')) {
        return;
      }
      setSelectedId(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, [selectedId]);

  useScrollReveal(`${groupFilter}:${query}`);

  const handleSelectCard = (id: BrickIconId) => {
    setSelectedId((prev) => (prev === id ? null : id));
  };

  const handleHoverStart = (id: BrickIconId) => {
    if (
      selectedId === null &&
      window.matchMedia('(hover: hover) and (pointer: fine)').matches &&
      !window.matchMedia('(max-width: 900px)').matches
    ) {
      setHoveredId(id);
    }
  };

  const handleHoverEnd = (id: BrickIconId) => {
    setHoveredId((prev) => (prev === id ? null : prev));
  };

  const renderCard = (item: (typeof BRICK_ICON_LIST)[number], idx: number) => (
    <TileCard
      key={item.id}
      item={item}
      groupLabel={BRICK_GROUPS.find((g) => g.id === item.group)?.label ?? item.group}
      isSelected={selectedId !== null && item.id === selectedId}
      revealClass={idx % 3 === 1 ? 'reveal-d1' : idx % 3 === 2 ? 'reveal-d2' : ''}
      onSelect={handleSelectCard}
      onHoverStart={handleHoverStart}
      onHoverEnd={handleHoverEnd}
    />
  );

  const showGrouped = groupFilter === 'all' && query.trim() === '';

  return (
    <main id="main-content" tabIndex={-1} className="ds-main tiles-main">
      <div className="ds-wrap">
        <header className="tiles-head">
          <div
            className="ds-band-label mono tiles-in"
            style={{ marginBottom: 0, '--tiles-in-delay': '0ms' } as CSSProperties}
          >
            <span>Tech Bricks Registry</span>
            <span>
              {BRICK_ICON_LIST.length} tools · {BRICK_GROUPS.length} groups
            </span>
          </div>
          <h1
            className="ds-display tiles-in"
            style={{ marginBottom: 0, '--tiles-in-delay': '60ms' } as CSSProperties}
            data-cursor="difference"
          >
            All tools &amp; tiles.
          </h1>
          <p
            className="ds-prose tiles-in"
            style={{ '--tiles-in-delay': '110ms' } as CSSProperties}
            data-cursor="lens"
          >
            Complete stack carried over from the previous portfolio — every language, framework,
            data store, AI tool, graphics API, and media app with its official webpage. Click any
            tile to pin it (click again to resume cycling).
          </p>
        </header>

        <div className="tiles-workspace">
          <aside
            className="tiles-spotlight-wrap"
            aria-label="Selected tile preview"
            onMouseEnter={() => setPreviewHovered(true)}
            onMouseLeave={() => setPreviewHovered(false)}
          >
            <div
              className="tiles-spotlight tiles-in"
              style={{ '--tiles-in-delay': '100ms' } as CSSProperties}
              data-cursor="surface"
            >
              <div className="tiles-spotlight__bar">
                <span className="mono soft">
                  {String(activeIdx + 1).padStart(2, '0')} /{' '}
                  {String(activeList.length).padStart(2, '0')}
                </span>
              </div>

              <TechBrick
                icon={activeItem.id}
                tone={activeItem.tone}
                size="xl"
                label={`${activeItem.label} (${activeItem.category})`}
                animateIcon
                onClick={() => {
                  const nextIdx = (activeIdx + 1) % activeList.length;
                  setSelectedId(activeList[nextIdx].id);
                }}
              />

              <div key={activeItem.id} className="tiles-spotlight__body tiles-spotlight__body--enter">
                <div>
                  <h2 className="tiles-spotlight__title">{activeItem.label}</h2>
                  <div className="mono tiles-spotlight__meta" style={{ marginTop: 8 }}>
                    <span>Group · {activeGroupLabel}</span>
                    <span>Category · {activeItem.category}</span>
                  </div>
                </div>

                <div className="tiles-spotlight__exp">
                  <p className="mono tiles-spotlight__exp-label">Where I used it</p>
                  <p className="ds-prose tiles-spotlight__desc" data-cursor="lens">
                    {BRICK_DESCRIPTIONS[activeItem.id]}
                  </p>
                </div>
              </div>
            </div>

            <div
              className="tiles-outside-links tiles-in"
              style={{ '--tiles-in-delay': '160ms' } as CSSProperties}
              aria-label="Tile links"
            >
              <a
                href={activeItem.url}
                target="_blank"
                rel="noreferrer"
                className="btn btn--sm tiles-ref-btn"
                data-cursor="action"
              >
                Visit {activeItem.label} ↗
              </a>
              {BRICK_USAGE_LINKS[activeItem.id].map((ref, idx) =>
                ref.internal ? (
                  <Link
                    key={`${activeItem.id}:${ref.url}`}
                    to={ref.url}
                    className="btn ghost btn--sm tiles-ref-btn tiles-outside-link"
                    style={{ '--link-i': idx } as CSSProperties}
                    data-cursor="action"
                  >
                    {ref.label}
                  </Link>
                ) : (
                  <a
                    key={`${activeItem.id}:${ref.url}`}
                    href={ref.url}
                    target="_blank"
                    rel="noreferrer"
                    className="btn ghost btn--sm tiles-ref-btn tiles-outside-link"
                    style={{ '--link-i': idx } as CSSProperties}
                    data-cursor="action"
                  >
                    {ref.label} ↗
                  </a>
                )
              )}
            </div>
          </aside>

          <div className="tiles-list-col">
            <div className="tiles-controls">
              <div
                className="tiles-search-row tiles-in"
                style={{ '--tiles-in-delay': '100ms' } as CSSProperties}
              >
                <input
                  type="search"
                  className="tiles-search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search tool or category..."
                  aria-label="Search tools"
                />
                <div className="tiles-search-wave">
                  <KineticBrickStage
                    pattern="harmonic-bar"
                    triad="aws-deployed"
                    unitPx={28}
                    intervalMs={1500}
                  />
                </div>
              </div>

              <div
                className="seg tiles-in"
                role="group"
                aria-label="Filter by group"
                style={{ '--tiles-in-delay': '150ms' } as CSSProperties}
              >
                <button
                  type="button"
                  aria-pressed={groupFilter === 'all'}
                  onClick={() => setGroupFilter('all')}
                  data-cursor="chip"
                >
                  All ({BRICK_ICON_LIST.length})
                </button>
                {BRICK_GROUPS.map((g) => {
                  const count = BRICK_ICON_LIST.filter((item) => item.group === g.id).length;
                  return (
                    <button
                      key={g.id}
                      type="button"
                      aria-pressed={groupFilter === g.id}
                      onClick={() => setGroupFilter(g.id)}
                      data-cursor="chip"
                    >
                      {g.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {filtered.length === 0 ? (
              <div className="tiles-empty mono reveal">No tools match “{query}”.</div>
            ) : showGrouped ? (
              <div className="tiles-groups">
                {BRICK_GROUPS.map((g) => {
                  const items = BRICK_ICON_LIST.filter((item) => item.group === g.id);
                  return (
                    <section key={g.id} className="tiles-group" aria-label={g.label}>
                      <div className="ds-band-label mono reveal" style={{ marginBottom: 0 }}>
                        <span>{g.label}</span>
                        <span>{items.length}</span>
                      </div>
                      <div className="tiles-grid">
                        {items.map((item, idx) => renderCard(item, idx))}
                      </div>
                    </section>
                  );
                })}
              </div>
            ) : (
              <div className="tiles-grid">
                {filtered.map((item, idx) => renderCard(item, idx))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
