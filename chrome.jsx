// Cursor + Topbar + Side nav
const { useState, useEffect, useRef, useMemo } = React;

const CURSOR_MQ = '(hover: hover) and (pointer: fine)';

function Cursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [hover, setHover] = useState(false);
  const [dark, setDark] = useState(false);
  const [enabled, setEnabled] = useState(() => {
    try {
      return window.matchMedia(CURSOR_MQ).matches;
    } catch (_) {
      return false;
    }
  });

  useEffect(() => {
    let mq;
    try {
      mq = window.matchMedia(CURSOR_MQ);
    } catch (_) {
      setEnabled(false);
      return undefined;
    }
    const sync = () => setEnabled(mq.matches);
    sync();
    if (mq.addEventListener) mq.addEventListener('change', sync);
    else mq.addListener(sync);
    return () => {
      if (mq.removeEventListener) mq.removeEventListener('change', sync);
      else mq.removeListener(sync);
    };
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;
    let rx = 0, ry = 0, dx = 0, dy = 0;
    let raf = 0;
    const onMove = (e) => {
      // Ignore synthetic mouse after touch — never show cursor on tap
      if (e.sourceCapabilities && e.sourceCapabilities.firesTouchEvents) return;
      if (e.pointerType && e.pointerType !== 'mouse') return;
      dx = e.clientX; dy = e.clientY;
      if (dotRef.current) dotRef.current.style.transform = `translate(${dx}px, ${dy}px) translate(-50%,-50%)`;
      // detect dark section under cursor
      const el = document.elementFromPoint(dx, dy);
      if (el) {
        const onDark = el.closest('.dark, .hero, .sidenav.on-dark');
        setDark(!!onDark);
        const interactive = el.closest('a, button, .work-row, .track, [data-cursor="hover"]');
        setHover(!!interactive);
      }
    };
    const tick = () => {
      rx += (dx - rx) * 0.18;
      ry += (dy - ry) * 0.18;
      if (ringRef.current) ringRef.current.style.transform = `translate(${rx}px, ${ry}px) translate(-50%,-50%)`;
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);
    return () => {
      window.removeEventListener('mousemove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <React.Fragment>
      <div ref={dotRef} className="cursor-dot" style={{ background: dark ? 'var(--paper)' : 'var(--ink)' }} />
      <div ref={ringRef} className={`cursor-ring${hover ? ' hover' : ''}${dark ? ' dark' : ''}`} />
    </React.Fragment>
  );
}

// Born 12 Dec 1995, 00:12 Europe/Rome
const BIRTH = { year: 1995, month: 12, day: 12, hour: 0, minute: 12, second: 0 };

function romeDateTime(date) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/Rome',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(date);
  const get = (t) => +parts.find((p) => p.type === t).value;
  return {
    year: get('year'),
    month: get('month'),
    day: get('day'),
    hour: get('hour') % 24, // en-GB can yield 24 near midnight in some engines
    minute: get('minute'),
    second: get('second'),
  };
}

function daysInMonth(year, month) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

function ageParts(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0');
  const n = romeDateTime(now);
  let years = n.year - BIRTH.year;
  let months = n.month - BIRTH.month;
  let days = n.day - BIRTH.day;
  let hours = n.hour - BIRTH.hour;
  let minutes = n.minute - BIRTH.minute;
  let seconds = n.second - BIRTH.second;

  if (seconds < 0) { seconds += 60; minutes -= 1; }
  if (minutes < 0) { minutes += 60; hours -= 1; }
  if (hours < 0) { hours += 24; days -= 1; }
  if (days < 0) {
    months -= 1;
    const pm = n.month === 1 ? 12 : n.month - 1;
    const py = n.month === 1 ? n.year - 1 : n.year;
    days += daysInMonth(py, pm);
  }
  if (months < 0) { months += 12; years -= 1; }

  return {
    date: [
      [pad(years), 'y'],
      [pad(months), 'm'],
      [pad(days), 'd'],
    ],
    time: [
      [pad(hours), 'h'],
      [pad(minutes), 'm'],
      [pad(seconds), 's'],
    ],
  };
}

function AgeRow({ parts }) {
  return (
    <span className="age-row">
      {parts.map(([num, unit], i) => (
        <React.Fragment key={i}>
          {i > 0 ? <span className="age-sep">:</span> : null}
          <span className="age-num">{num}</span>
          <span className="age-unit">{unit}</span>
        </React.Fragment>
      ))}
    </span>
  );
}

function BirthAge({ className = '' }) {
  const [parts, setParts] = useState(() => ageParts());
  useEffect(() => {
    const tick = () => setParts(ageParts());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className={`age ${className}`.trim()} aria-label="Age since 12 Dec 1995, 00:12">
      <AgeRow parts={parts.date} />
      <AgeRow parts={parts.time} />
    </span>
  );
}

function Topbar() {
  const [time, setTime] = useState('');
  useEffect(() => {
    const fmt = () => {
      const d = new Date();
      const opts = { timeZone: 'Europe/Rome', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false };
      setTime(new Intl.DateTimeFormat('en-GB', opts).format(d));
    };
    fmt();
    const id = setInterval(fmt, 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <header className="topbar">
      <div className="left">
        <span className="mark">Giovanni Tommasi<span style={{opacity:0.5,marginLeft:8}}>©'26</span></span>
      </div>
      <div className="clock">
        <span className="hideSm">Milan, IT</span>
        <span>{time} CET</span>
      </div>
    </header>
  );
}

function SideNav({ sections, active, onJump, dark }) {
  // Momentarily hide desktop Index-page anchors — restore by removing this return
  return null;

  // Desktop anchors: only while on Index (hero). Commented out to show always:
  // /* always-visible sidenav */
  if (active !== 'top') return null;

  return (
    <nav className={`sidenav${dark ? ' on-dark' : ''}`}>
      {sections.map((s, i) => (
        // Hide Index anchor for now — restore with: remove this early return
        s.id === 'top' ? null : (
          <button key={s.id} className={active === s.id ? 'active' : ''} onClick={() => onJump(s.id)} data-cursor="hover">
            <span className="bar" />
            <span>{String(i).padStart(2, '0')} / {s.label}</span>
          </button>
        )
      ))}
    </nav>
  );
}

window.Cursor = Cursor;
window.Topbar = Topbar;
window.SideNav = SideNav;
window.BirthAge = BirthAge;
