import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';

interface TopNavBarProps {
  ariaLabel: string;
  navGroupLabel?: string;
  navItems: ReactNode;
  cursorEnabled: boolean;
  onToggleCursor: () => void;
  showBrand?: boolean;
  brandTo?: string;
  compactThemeOnBrand?: boolean;
}

export function TopNavBar({
  ariaLabel,
  navGroupLabel = 'Sections',
  navItems,
  cursorEnabled,
  onToggleCursor,
  showBrand = false,
  brandTo,
  compactThemeOnBrand = false,
}: TopNavBarProps) {
  const { theme, setTheme } = useTheme();

  return (
    <nav
      className={`glass-bar pf-nav${compactThemeOnBrand && showBrand ? ' pf-nav--brand-compact' : ''}`}
      role="toolbar"
      aria-label={ariaLabel}
    >
      <div className={`pf-nav__left${showBrand ? ' is-visible' : ''}`}>
        {brandTo ? (
          <Link
            to={brandTo}
            className="pf-nav__brand"
            aria-label="Giovanni Tommasi — Home"
            tabIndex={showBrand ? 0 : -1}
            aria-hidden={!showBrand}
            data-cursor="chip"
          >
            GT
          </Link>
        ) : (
          <a
            href="#top"
            className="pf-nav__brand"
            aria-label="Giovanni Tommasi — back to top"
            tabIndex={showBrand ? 0 : -1}
            aria-hidden={!showBrand}
            onClick={(e) => {
              e.preventDefault();
              const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
              window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
            }}
            data-cursor="chip"
          >
            GT
          </a>
        )}
      </div>

      <div className="seg pf-nav__anchors" role="group" aria-label={navGroupLabel}>
        {navItems}
      </div>

      <div className="seg pf-nav__theme" role="group" aria-label="Color theme">
        <button
          type="button"
          className="seg-icon"
          aria-label="Light theme"
          title="Light theme"
          aria-pressed={theme === 'light'}
          onClick={() => setTheme('light')}
          data-cursor="chip"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
          </svg>
        </button>
        <button
          type="button"
          className="seg-icon"
          aria-label="Dark theme"
          title="Dark theme"
          aria-pressed={theme === 'dark'}
          onClick={() => setTheme('dark')}
          data-cursor="chip"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
          </svg>
        </button>
      </div>

      <div className="seg cursor-seg" role="group" aria-label="Custom cursor">
        <button
          type="button"
          aria-pressed={cursorEnabled}
          onClick={onToggleCursor}
          data-cursor="chip"
        >
          {cursorEnabled ? '● Cursor' : '○ Cursor'}
        </button>
      </div>
    </nav>
  );
}
