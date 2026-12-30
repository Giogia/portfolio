import { useEffect, useRef } from 'react';

/** Downloads a remote poster image via Blob URL, falling back to a new tab if blocked. */
export async function downloadPosterImage(url: string, filename: string): Promise<void> {
  try {
    const res = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const blob = await res.blob();
    const objUrl = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = objUrl;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.setTimeout(() => URL.revokeObjectURL(objUrl), 1000);
  } catch {
    window.open(url, '_blank', 'noopener,noreferrer');
  }
}

interface PosterLightboxProps {
  open: boolean;
  src: string;
  title: string;
  onClose: () => void;
  onDownload: () => void;
}

export function PosterLightbox({
  open,
  src,
  title,
  onClose,
  onDownload,
}: PosterLightboxProps) {
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      prevFocus?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="pf-poster-modal"
      role="dialog"
      aria-modal="true"
      aria-label={`${title} poster`}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="pf-poster-modal__dialog">
        <div className="device-chrome pf-poster-modal__head">
          <span className="pf-poster-modal__title mono">{title} — Poster</span>
          <div className="pf-poster-modal__actions">
            <button
              type="button"
              className="btn ghost btn--sm"
              onClick={onDownload}
              data-cursor="action"
            >
              Download ↓
            </button>
            <a
              href={src}
              target="_blank"
              rel="noreferrer"
              className="btn ghost btn--sm"
              data-cursor="action"
            >
              Open ↗
            </a>
            <button
              ref={closeBtnRef}
              type="button"
              className="btn ghost btn--sm pf-chrome-reset"
              aria-label={`Close ${title} poster`}
              title="Close poster"
              onClick={onClose}
              data-cursor="action"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="square"
                aria-hidden="true"
              >
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>
        <div className="pf-poster-modal__body">
          <img
            src={src}
            alt={`${title} reconstruction poster`}
            className="pf-poster-modal__img"
          />
        </div>
      </div>
    </div>
  );
}
