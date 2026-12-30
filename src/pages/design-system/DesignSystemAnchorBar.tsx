import { useCallback, useEffect, useRef, useState, type MouseEvent } from 'react';

const DS_SECTIONS: readonly {
  id: string;
  num: string;
  label: string;
  desktopOnly?: boolean;
}[] = [
  { id: 'principles', num: '01', label: 'Principles' },
  { id: 'color', num: '02', label: 'Color' },
  { id: 'brick-palette', num: '03', label: 'Tokens' },
  { id: 'type', num: '04', label: 'Type' },
  { id: 'space', num: '05', label: 'Space' },
  { id: 'materials', num: '06', label: 'Materials' },
  { id: 'radii', num: '07', label: 'Radii' },
  { id: 'motion', num: '08', label: 'Motion' },
  { id: 'tech-bricks', num: '09', label: 'Bricks' },
  { id: 'secondary', num: '10', label: 'Cursor', desktopOnly: true },
  { id: 'components', num: '11', label: 'Components' },
  { id: 'embeds', num: '12', label: 'Frames' },
];

interface SectionOffset {
  id: string;
  top: number;
}

export function DesignSystemAnchorBar() {
  const [activeId, setActiveId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const topNavBottomRef = useRef(64);
  const docHeightRef = useRef(0);
  const sectionTopsRef = useRef<SectionOffset[]>([]);
  const autoScrollingRef = useRef(false);
  const idleTimerRef = useRef<number | null>(null);

  const releaseAutoScroll = useCallback(() => {
    autoScrollingRef.current = false;
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
    window.removeEventListener('scrollend', releaseAutoScroll);
  }, []);

  const bumpAutoScrollIdle = useCallback(
    (ms = 140) => {
      if (idleTimerRef.current !== null) {
        window.clearTimeout(idleTimerRef.current);
      }
      idleTimerRef.current = window.setTimeout(releaseAutoScroll, ms);
    },
    [releaseAutoScroll]
  );

  const measureLayout = useCallback(() => {
    const topNavBottom = document
      .querySelector<HTMLElement>('.glass-bar.pf-nav')
      ?.getBoundingClientRect().bottom;
    topNavBottomRef.current = topNavBottom ?? 64;

    const scrollY = window.scrollY;
    const offsets: SectionOffset[] = [];
    for (const s of DS_SECTIONS) {
      const el = document.getElementById(s.id);
      if (!el || el.getClientRects().length === 0) continue;
      const target = el.querySelector<HTMLElement>('.ds-band-label') ?? el;
      offsets.push({
        id: s.id,
        top: target.getBoundingClientRect().top + scrollY,
      });
    }
    sectionTopsRef.current = offsets;
    docHeightRef.current = document.documentElement.scrollHeight;
  }, []);

  const syncActiveFromCache = useCallback(() => {
    if (autoScrollingRef.current) {
      bumpAutoScrollIdle(140);
      return;
    }

    const offsets = sectionTopsRef.current;
    if (offsets.length === 0) return;

    const y = window.scrollY;
    let next: string | null = null;
    if (y + window.innerHeight >= docHeightRef.current - 8) {
      next = offsets[offsets.length - 1].id;
    } else {
      const threshold = y + window.innerHeight * 0.5;
      for (let i = 0; i < offsets.length; i += 1) {
        if (offsets[i].top <= threshold) {
          next = offsets[i].id;
        } else {
          break;
        }
      }
    }
    setActiveId((prev) => (prev === next ? prev : next));
  }, [bumpAutoScrollIdle]);

  useEffect(() => {
    let active = true;
    const onResizeOrLayout = () => {
      measureLayout();
      syncActiveFromCache();
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && navRef.current.contains(e.target as Node)) return;
      setMenuOpen(false);
      releaseAutoScroll();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
      if (
        e.key === 'ArrowUp' ||
        e.key === 'ArrowDown' ||
        e.key === 'PageUp' ||
        e.key === 'PageDown' ||
        e.key === 'Home' ||
        e.key === 'End' ||
        e.key === ' '
      ) {
        releaseAutoScroll();
      }
    };

    onResizeOrLayout();
    const ro =
      typeof ResizeObserver !== 'undefined'
        ? new ResizeObserver(onResizeOrLayout)
        : null;
    if (ro) {
      const wrap = document.querySelector('.ds-wrap');
      if (wrap) ro.observe(wrap);
    }

    if (document.fonts?.ready) {
      void document.fonts.ready.then(() => {
        if (active) onResizeOrLayout();
      });
    }

    window.addEventListener('scroll', syncActiveFromCache, { passive: true });
    window.addEventListener('resize', onResizeOrLayout, { passive: true });
    window.addEventListener('wheel', releaseAutoScroll, { passive: true });
    window.addEventListener('touchstart', releaseAutoScroll, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('keydown', onKeyDown, { passive: true });

    return () => {
      active = false;
      ro?.disconnect();
      releaseAutoScroll();
      window.removeEventListener('scroll', syncActiveFromCache);
      window.removeEventListener('resize', onResizeOrLayout);
      window.removeEventListener('wheel', releaseAutoScroll);
      window.removeEventListener('touchstart', releaseAutoScroll);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [measureLayout, releaseAutoScroll, syncActiveFromCache]);

  const handleAnchorClick = useCallback(
    (e: MouseEvent<HTMLAnchorElement>, id: string) => {
      e.preventDefault();
      measureLayout();
      const entry = sectionTopsRef.current.find((s) => s.id === id);
      if (!entry) return;

      const top = Math.max(0, Math.round(entry.top - topNavBottomRef.current - 36));
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      releaseAutoScroll();
      setMenuOpen(false);
      setActiveId(id);

      if (!reduced && Math.abs(window.scrollY - top) > 2) {
        autoScrollingRef.current = true;
        bumpAutoScrollIdle(220);
        window.addEventListener('scrollend', releaseAutoScroll, { once: true });
      }

      window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
      window.history.replaceState(null, '', `#${id}`);
    },
    [bumpAutoScrollIdle, measureLayout, releaseAutoScroll]
  );

  const activeSection = activeId
    ? DS_SECTIONS.find((s) => s.id === activeId) ?? null
    : null;

  return (
    <nav
      ref={navRef}
      className={`glass-bar ds-subnav${menuOpen ? ' is-open' : ''}`}
      aria-label="Design system sections"
    >
      <div
        id="ds-section-anchors"
        className="seg ds-subnav__track"
        role="group"
        aria-label="Jump to section"
      >
        {DS_SECTIONS.map((s) => (
          <a
            key={s.id}
            href={`#${s.id}`}
            onClick={(e) => handleAnchorClick(e, s.id)}
            className={
              [s.desktopOnly ? 'desktop-only' : '', activeId === s.id ? 'is-active' : '']
                .filter(Boolean)
                .join(' ') || undefined
            }
            aria-current={activeId === s.id ? 'location' : undefined}
            data-cursor="chip"
          >
            {s.label}
          </a>
        ))}
      </div>

      <button
        type="button"
        className="ds-subnav__toggle"
        aria-expanded={menuOpen}
        aria-controls="ds-section-anchors"
        onClick={() => setMenuOpen((o) => !o)}
        data-cursor="chip"
      >
        <span>{activeSection ? `${activeSection.num} · ${activeSection.label}` : 'Sections'}</span>
        <svg
          viewBox="0 0 16 16"
          width="12"
          height="12"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M4 10l4-4 4 4" />
        </svg>
      </button>
    </nav>
  );
}
