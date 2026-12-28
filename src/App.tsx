import { lazy, Suspense, useEffect, useState } from 'react';
import { BrowserRouter, Link, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { TopNavBar } from './components/TopNavBar';
import { ReactiveCursor } from './pages/design-system/ReactiveCursor';
import './pages/design-system/design-system.css';
import { PortfolioPage, type PortfolioSectionId } from './pages/PortfolioPage';

const DesignSystemPage = lazy(() =>
  import('./pages/DesignSystemPage').then((m) => ({ default: m.DesignSystemPage }))
);
const TilesPage = lazy(() =>
  import('./pages/TilesPage').then((m) => ({ default: m.TilesPage }))
);

const CURSOR_STORAGE_KEY = 'ds-cursor';

function getInitialCursor(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const saved = window.localStorage.getItem(CURSOR_STORAGE_KEY);
    return saved === null ? true : saved === '1';
  } catch {
    return true;
  }
}

function AppShell() {
  const { pathname } = useLocation();
  const [cursorEnabled, setCursorEnabled] = useState<boolean>(getInitialCursor);
  const [showBrand, setShowBrand] = useState(false);
  const [activeSection, setActiveSection] = useState<PortfolioSectionId | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(CURSOR_STORAGE_KEY, cursorEnabled ? '1' : '0');
    } catch {
      // Ignore storage access errors.
    }
  }, [cursorEnabled]);

  useEffect(() => {
    setShowBrand(false);
    setActiveSection(null);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    let timer: number | null = null;
    const onScrollActivity = () => {
      document.body.classList.add('is-page-scrolling');
      if (timer !== null) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        timer = null;
        document.body.classList.remove('is-page-scrolling');
        window.dispatchEvent(new Event('portfolio:cursor-recheck'));
      }, 400);
    };
    window.addEventListener('scroll', onScrollActivity, { passive: true });
    window.addEventListener('wheel', onScrollActivity, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScrollActivity);
      window.removeEventListener('wheel', onScrollActivity);
      if (timer !== null) window.clearTimeout(timer);
      document.body.classList.remove('is-page-scrolling');
    };
  }, []);

  const isHome = pathname === '/';

  const navItems = isHome ? (
    <>
      <a
        href="#work"
        className={activeSection === 'work' ? 'is-active' : undefined}
        aria-current={activeSection === 'work' ? 'location' : undefined}
        data-cursor="chip"
      >
        Work
      </a>
      <a
        href="#proof"
        className={activeSection === 'proof' ? 'is-active' : undefined}
        aria-current={activeSection === 'proof' ? 'location' : undefined}
        data-cursor="chip"
      >
        Proof
      </a>
      <a
        href="#about"
        className={activeSection === 'about' ? 'is-active' : undefined}
        aria-current={activeSection === 'about' ? 'location' : undefined}
        data-cursor="chip"
      >
        About
      </a>
      <Link to="/design-system" data-cursor="chip">
        System
      </Link>
      <Link to="/tiles" data-cursor="chip">
        Tiles
      </Link>
    </>
  ) : (
    <>
      <Link
        to="/design-system"
        aria-current={pathname === '/design-system' ? 'page' : undefined}
        data-cursor="chip"
      >
        System
      </Link>
      <Link
        to="/tiles"
        aria-current={pathname === '/tiles' ? 'page' : undefined}
        data-cursor="chip"
      >
        Tiles
      </Link>
    </>
  );

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>
      <ReactiveCursor enabled={cursorEnabled} />
      <TopNavBar
        ariaLabel={isHome ? 'Portfolio navigation' : 'Site navigation'}
        navGroupLabel={isHome ? 'Sections' : 'Navigation'}
        showBrand={isHome ? showBrand : true}
        brandTo={isHome ? undefined : '/'}
        compactThemeOnBrand={isHome}
        cursorEnabled={cursorEnabled}
        onToggleCursor={() => setCursorEnabled((c) => !c)}
        navItems={navItems}
      />
      <Suspense fallback={null}>
        <Routes>
          <Route
            path="/"
            element={
              <PortfolioPage
                onShowBrandChange={setShowBrand}
                onActiveSectionChange={setActiveSection}
              />
            }
          />
          <Route path="/design-system" element={<DesignSystemPage />} />
          <Route path="/tiles" element={<TilesPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
    </>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <AppShell />
    </BrowserRouter>
  );
}
