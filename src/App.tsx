import { BrowserRouter, Link, Navigate, Route, Routes } from 'react-router-dom';
import { DesignSystemPage } from './pages/DesignSystemPage';

function HomeShell() {
  return (
    <main className="ds-main">
      <div className="ds-wrap">
        <p className="mono soft">Giovanni Tommasi — PR 1 Shell</p>
        <h1 className="ds-hero-title">Portfolio</h1>
        <p className="ds-lead" style={{ marginBottom: 28 }}>
          Vite + React + TypeScript foundation is live. Prototype Lab routes arrive in PR 4.
        </p>
        <div className="seg">
          <Link to="/design-system">Open /design-system →</Link>
        </div>
      </div>
    </main>
  );
}

export function App() {
  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<HomeShell />} />
        <Route path="/design-system" element={<DesignSystemPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
