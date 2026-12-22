import { useCallback, useEffect, useRef, useState } from 'react';

interface ThesisPdfCarouselProps {
  pageCount: number;
  pdfHref: string;
  logoSrc?: string;
  logoAlt?: string;
  logoHref?: string;
  className?: string;
}

export function ThesisPdfCarousel({
  pageCount,
  pdfHref,
  logoSrc,
  logoAlt = 'Politecnico di Milano',
  logoHref,
  className = '',
}: ThesisPdfCarouselProps) {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const rafRef = useRef(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const syncActive = useCallback(() => {
    rafRef.current = 0;
    const track = trackRef.current;
    if (!track) return;
    const center = track.scrollLeft + track.clientWidth * 0.5;
    let bestIdx = 0;
    let bestDist = Infinity;
    for (let i = 0; i < track.children.length; i += 1) {
      const el = track.children[i] as HTMLElement;
      const dist = Math.abs(el.offsetLeft + el.offsetWidth * 0.5 - center);
      if (dist < bestDist) {
        bestDist = dist;
        bestIdx = i;
      }
    }
    setActiveIndex(bestIdx);
  }, []);

  const handleScroll = useCallback(() => {
    if (!rafRef.current) rafRef.current = window.requestAnimationFrame(syncActive);
  }, [syncActive]);

  useEffect(
    () => () => {
      if (rafRef.current) window.cancelAnimationFrame(rafRef.current);
    },
    []
  );

  const scrollByPage = useCallback(
    (delta: number) => {
      const track = trackRef.current;
      if (!track) return;
      const nextIdx = Math.max(0, Math.min(pageCount - 1, activeIndex + delta));
      const target = track.children[nextIdx] as HTMLElement | undefined;
      if (!target) return;
      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      track.scrollTo({
        left: target.offsetLeft - (track.clientWidth - target.offsetWidth) * 0.5,
        behavior: reduced ? 'auto' : 'smooth',
      });
      setActiveIndex(nextIdx);
    },
    [activeIndex, pageCount]
  );

  const counter = `${String(activeIndex + 1).padStart(2, '0')} / ${String(pageCount).padStart(2, '0')}`;

  return (
    <div className={`device pf-pdf-device ${className}`.trim()} data-cursor="surface">
      <div className="device-chrome pf-device-chrome">
        <div className="pf-device-chrome__left">
          {logoSrc &&
            (logoHref ? (
              <a
                href={logoHref}
                className="pf-brick-link"
                aria-label={`${logoAlt} — About & Education`}
                title={`${logoAlt} — About & Education`}
                data-cursor="chip"
              >
                <span
                  className="tech-brick tech-brick--sm pf-brand-tile"
                  style={{ background: 'var(--brick-cobalt-ink-bg)' }}
                  aria-hidden="true"
                >
                  <img src={logoSrc} alt="" className="pf-brand-tile__img" loading="lazy" decoding="async" />
                </span>
              </a>
            ) : (
              <span
                className="tech-brick tech-brick--sm pf-brand-tile"
                style={{ background: 'var(--brick-cobalt-ink-bg)' }}
                title={logoAlt}
              >
                <img src={logoSrc} alt={logoAlt} className="pf-brand-tile__img" loading="lazy" decoding="async" />
              </span>
            ))}
          <span className="url">Giovanni-Tommasi-Thesis.pdf</span>
        </div>

        <div className="pf-pdf-controls">
          <span className="mono soft pf-pdf-counter">{counter}</span>
          <button
            type="button"
            className="btn ghost btn--sm pf-chrome-reset"
            aria-label="Previous thesis page"
            disabled={activeIndex === 0}
            onClick={() => scrollByPage(-1)}
            data-cursor="action"
          >
            ←
          </button>
          <button
            type="button"
            className="btn ghost btn--sm pf-chrome-reset"
            aria-label="Next thesis page"
            disabled={activeIndex >= pageCount - 1}
            onClick={() => scrollByPage(1)}
            data-cursor="action"
          >
            →
          </button>
          <a
            href={pdfHref}
            target="_blank"
            rel="noreferrer"
            className="btn ghost btn--sm pf-pdf-link"
            data-cursor="action"
          >
            PDF
          </a>
        </div>
      </div>

      <div className="pf-pdf-stage">
        <div
          ref={trackRef}
          className="pf-pdf-track"
          onScroll={handleScroll}
          role="region"
          aria-label="MSc Thesis PDF pages — scroll horizontally"
        >
          {Array.from({ length: pageCount }, (_, i) => {
            const pageNum = i + 1;
            const pad = String(pageNum).padStart(2, '0');
            const shouldLoad = Math.abs(i - activeIndex) <= 4;
            return (
              <div key={pageNum} className="pf-pdf-page">
                {shouldLoad && (
                  <img
                    src={`${import.meta.env.BASE_URL}thesis-pages/page-${pad}.jpg`}
                    alt={`Thesis page ${pageNum} of ${pageCount}`}
                    loading="lazy"
                    decoding="async"
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
