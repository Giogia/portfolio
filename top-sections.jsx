// Hero + About + Services
const HERO_BG_FADE_MS = 1400;
const HERO_BG_CYCLE_MS_MOBILE = 4000;
const HERO_BG_CYCLE_MS_DESKTOP = 5000;
const HERO_BG_CYCLE_MQ = '(max-width: 720px)';
/* Temporarily disabled hero backgrounds */
const HERO_BG_ENABLED = false;

const HeroSection = () => {
  const bgRef = React.useRef(null);
  const veilRef = React.useRef(null);
  const heroRef = React.useRef(null);
  const cleanupRef = React.useRef(null);
  const incomingCleanupRef = React.useRef(null);
  const fadeTimerRef = React.useRef(null);
  const transitioningRef = React.useRef(false);
  const bgModeRef = React.useRef(null);
  const applyPauseRef = React.useRef(() => {});
  const api = window.heroBgModes;
  const [bgMode, setBgMode] = React.useState(() =>
    (api && api.resolveDefaultMode) ? api.resolveDefaultMode() : 'generative'
  );
  const [locked, setLocked] = React.useState(() => !!(api && api.isLocked && api.isLocked()));
  const lockedRef = React.useRef(locked);
  lockedRef.current = locked;
  bgModeRef.current = bgMode;

  const pauseCleanup = (c, paused) => {
    if (c && typeof c.setPaused === 'function') c.setPaused(paused);
  };

  const mountRenderer = React.useCallback((el, mode, opts) => {
    opts = opts || {};
    const eventTarget = heroRef.current || el.parentElement;
    let cleanup = function () {};
    if (mode === 'generative' && window.initLatentBg) {
      cleanup = window.initLatentBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'mosaic' && window.initMosaicBg) {
      cleanup = window.initMosaicBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'lightspeed' && window.initLightspeedBg) {
      cleanup = window.initLightspeedBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'dotted' && window.initDottedWavesBg) {
      cleanup = window.initDottedWavesBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'squircle' && window.initSquircleShiftBg) {
      cleanup = window.initSquircleShiftBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'neural' && window.initNeuralTunnelBg) {
      cleanup = window.initNeuralTunnelBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'grain' && window.initGrainWaveBg) {
      cleanup = window.initGrainWaveBg(el, { eventTarget }) || cleanup;
    } else if (mode === 'retro' && window.initFaultyTerminal) {
      cleanup = window.initFaultyTerminal(el, {
        scale: 2,
        digitSize: 1.2,
        scanlineIntensity: 0.5,
        glitchAmount: 1.5,
        flickerAmount: 1.1,
        noiseAmp: 1,
        dither: 0.15,
        curvature: 0.12,
        tint: '#A7EF9E',
        mouseStrength: 0.15,
        brightness: 0.5,
        pageLoadAnimation: opts.pageLoadAnimation !== false,
        eventTarget,
      }) || cleanup;
    }
    return cleanup;
  }, []);

  const resetVeil = React.useCallback((mode) => {
    const veil = veilRef.current;
    if (!veil) return;
    veil.innerHTML = '';
    const layer = document.createElement('div');
    layer.className = 'hero-veil-layer';
    layer.setAttribute('data-bg', mode);
    veil.appendChild(layer);
  }, []);

  const hardSwap = React.useCallback((mode) => {
    const container = bgRef.current;
    if (!container) return;
    if (fadeTimerRef.current) {
      clearTimeout(fadeTimerRef.current);
      fadeTimerRef.current = null;
    }
    if (cleanupRef.current) {
      cleanupRef.current();
      cleanupRef.current = null;
    }
    if (incomingCleanupRef.current) {
      incomingCleanupRef.current();
      incomingCleanupRef.current = null;
    }
    container.innerHTML = '';
    const layer = document.createElement('div');
    layer.className = 'hero-bg-layer';
    container.appendChild(layer);
    cleanupRef.current = mountRenderer(layer, mode);
    resetVeil(mode);
    transitioningRef.current = false;
  }, [mountRenderer, resetVeil]);

  React.useEffect(() => {
    if (!HERO_BG_ENABLED) return undefined;
    hardSwap(bgMode);
    return () => {
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (cleanupRef.current) {
        cleanupRef.current();
        cleanupRef.current = null;
      }
      if (incomingCleanupRef.current) {
        incomingCleanupRef.current();
        incomingCleanupRef.current = null;
      }
    };
    // Initial mount only — later swaps go through switchMode with fade.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pause animated backgrounds when hero is off-screen or tab is hidden
  React.useEffect(() => {
    if (!HERO_BG_ENABLED) return undefined;
    const hero = heroRef.current;
    if (!hero) return;
    let offscreen = false;
    let hidden = document.visibilityState === 'hidden';

    const applyPause = () => {
      const paused = offscreen || hidden;
      // Keep both outgoing + incoming animating during crossfade (avoids a frozen fade-out).
      pauseCleanup(cleanupRef.current, paused);
      pauseCleanup(incomingCleanupRef.current, paused);
    };
    applyPauseRef.current = applyPause;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.target === hero) {
            offscreen = !e.isIntersecting;
            applyPause();
          }
        });
      },
      { threshold: 0.05 }
    );
    io.observe(hero);

    const onVis = () => {
      hidden = document.visibilityState === 'hidden';
      applyPause();
    };
    document.addEventListener('visibilitychange', onVis);
    applyPause();

    return () => {
      applyPauseRef.current = () => {};
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
    // Refs only — pause targets update without rebinding observers.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const switchMode = React.useCallback((mode) => {
    if (!api || !api.isAllowedMode(mode)) return;
    if (mode === bgModeRef.current) return;

    // Persist only while locked — random auto-cycle must not write localStorage
    if (lockedRef.current) api.writeStoredMode(mode);
    // Advance immediately so the next click always targets the following mode
    // (even if a crossfade is still running).
    bgModeRef.current = mode;
    setBgMode(mode);

    const snapTo = () => {
      if (fadeTimerRef.current) {
        clearTimeout(fadeTimerRef.current);
        fadeTimerRef.current = null;
      }
      if (incomingCleanupRef.current) {
        incomingCleanupRef.current();
        incomingCleanupRef.current = null;
      }
      hardSwap(mode);
      transitioningRef.current = false;
      applyPauseRef.current();
    };

    const reduce = api.prefersReducedMotion && api.prefersReducedMotion();
    if (reduce) {
      snapTo();
      return;
    }

    const container = bgRef.current;
    const veil = veilRef.current;
    if (!container) return;

    // Click/auto during an in-flight fade: snap to the new mode (no dropped clicks)
    if (transitioningRef.current) {
      snapTo();
      return;
    }

    transitioningRef.current = true;

    const outgoingBg = container.querySelectorAll('.hero-bg-layer');
    const outgoingVeil = veil ? veil.querySelectorAll('.hero-veil-layer') : [];
    const incomingBg = document.createElement('div');
    incomingBg.className = 'hero-bg-layer is-incoming';
    container.appendChild(incomingBg);
    incomingCleanupRef.current = mountRenderer(incomingBg, mode, { pageLoadAnimation: false });
    // Both shaders keep running through the fade — outgoing only stops when removed
    applyPauseRef.current();

    let incomingVeil = null;
    if (veil) {
      incomingVeil = document.createElement('div');
      incomingVeil.className = 'hero-veil-layer is-incoming';
      incomingVeil.setAttribute('data-bg', mode);
      veil.appendChild(incomingVeil);
    }

    requestAnimationFrame(() => {
      incomingBg.classList.add('is-visible');
      outgoingBg.forEach((layer) => layer.classList.add('is-leaving'));
      if (incomingVeil) incomingVeil.classList.add('is-visible');
      outgoingVeil.forEach((layer) => layer.classList.add('is-leaving'));
    });

    fadeTimerRef.current = window.setTimeout(() => {
      fadeTimerRef.current = null;
      outgoingBg.forEach((layer) => layer.remove());
      outgoingVeil.forEach((layer) => layer.remove());
      if (cleanupRef.current) cleanupRef.current();
      cleanupRef.current = incomingCleanupRef.current;
      incomingCleanupRef.current = null;
      incomingBg.classList.remove('is-incoming', 'is-visible');
      if (incomingVeil) incomingVeil.classList.remove('is-incoming', 'is-visible');
      transitioningRef.current = false;
      applyPauseRef.current();
    }, HERO_BG_FADE_MS);
  }, [api, hardSwap, mountRenderer]);

  // Auto-cycle while unlocked: 4s mobile / 5s desktop. Skip when reduced-motion.
  React.useEffect(() => {
    if (!HERO_BG_ENABLED) return undefined;
    if (!api || locked) return undefined;
    if (api.prefersReducedMotion && api.prefersReducedMotion()) return undefined;
    const mq = window.matchMedia(HERO_BG_CYCLE_MQ);
    let id;
    const start = () => {
      if (id) clearInterval(id);
      const ms = mq.matches ? HERO_BG_CYCLE_MS_MOBILE : HERO_BG_CYCLE_MS_DESKTOP;
      id = window.setInterval(() => {
        if (transitioningRef.current) return;
        switchMode(api.nextMode(bgModeRef.current));
      }, ms);
    };
    start();
    const onChange = () => start();
    if (mq.addEventListener) mq.addEventListener('change', onChange);
    else mq.addListener(onChange);
    return () => {
      clearInterval(id);
      if (mq.removeEventListener) mq.removeEventListener('change', onChange);
      else mq.removeListener(onChange);
    };
  }, [api, locked, switchMode]);

  const toggleLock = (e) => {
    e.stopPropagation();
    if (!api) return;
    if (locked) {
      api.clearStoredMode();
      setLocked(false);
    } else {
      api.writeStoredMode(bgModeRef.current);
      setLocked(true);
    }
  };

  const onHeroBgClick = (e) => {
    if (e.target.closest('button, a, input, textarea, label, .hero-scroll')) return;
    if (!api) return;
    switchMode(api.nextMode(bgModeRef.current));
  };

  const label = api ? api.modeLabel(bgMode) : 'BG · GEN';
  const cycleSec = (typeof window !== 'undefined' && window.matchMedia(HERO_BG_CYCLE_MQ).matches)
    ? HERO_BG_CYCLE_MS_MOBILE / 1000
    : HERO_BG_CYCLE_MS_DESKTOP / 1000;
  const aria = locked
    ? (label + ' — locked. Click to resume auto-cycle.')
    : (label + ` — auto-cycling every ${cycleSec} seconds. Click to lock this one.`);

  return (
    <section id="top" className="hero" data-cursor="dark" ref={heroRef} /* onClick={onHeroBgClick} */>
      {/* Temporarily disabled hero backgrounds
      <div className="hero-bg" ref={bgRef} aria-hidden="true"></div>
      <div className="hero-veil" ref={veilRef} aria-hidden="true"></div>
      */}
      <div className="hero-avail">
        <div className="mono hero-avail-label">
          ●&nbsp;&nbsp;Available · Now
        </div>
      </div>

      <div className="hero-main">
        <div className="marquee-row">
          <div className="marquee-track">
            <span className="name">Giovanni Tommasi</span>
            <span className="star">●</span>
            <span className="name">Coding & Media</span>
            <span className="star">●</span>
            <span className="name">Giovanni Tommasi</span>
            <span className="star">●</span>
            <span className="name">Coding & Media</span>
            <span className="star">●</span>
          </div>
        </div>

        <div className="hero-meta">
          <div className="col">
            <strong>Product &amp; Design Engineer</strong>
            Milan, IT · Open to EU remote &amp; relocation
          </div>
          <div className="col">
            <strong>(01) Discipline</strong>
            Product · Media · AI · UI · Graphics
          </div>
          <div className="col tagline">
            “From system architecture to motion — building media products end to end.”
          </div>
        </div>
      </div>

      {/* Temporarily disabled hero backgrounds
      <button
        type="button"
        className={`hero-bg-toggle${locked ? ' is-locked' : ''}`}
        onClick={toggleLock}
        aria-label={aria}
        aria-pressed={locked}
        data-cursor="hover"
      >
        <span className="hero-bg-toggle-label">{label}</span>
      </button>
      */}

      <div className="hero-scroll">
        <span>Scroll</span>
        <span className="line" />
        <span>(01) About</span>
      </div>
    </section>
  );
};

const ABOUT_TAGS = [
  { id: 'product', label: '#product' },
  { id: 'media', label: '#media' },
  { id: 'ai', label: '#ai' },
  { id: 'ui', label: '#ui' },
  { id: 'graphics', label: '#graphics' },
];

const AboutSection = () => {
  const BirthAge = window.BirthAge;
  const tagsRef = React.useRef(null);
  const [pinnedTag, setPinnedTag] = React.useState(null);
  const [hoverTag, setHoverTag] = React.useState(null);
  const shownTag = pinnedTag || hoverTag;

  const toggleTag = (id) => {
    setHoverTag(null);
    setPinnedTag((cur) => (cur === id ? null : id));
  };
  const canHover = () =>
    window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  React.useEffect(() => {
    const onPointerDown = (e) => {
      if (tagsRef.current && tagsRef.current.contains(e.target)) return;
      setPinnedTag(null);
      setHoverTag(null);
    };
    document.addEventListener('pointerdown', onPointerDown);
    return () => document.removeEventListener('pointerdown', onPointerDown);
  }, []);

  return (
    <section id="about" className="section">
      <div className="section-head">
        <span className="ix">(01) — About</span>
        <span className="ix">/01</span>
      </div>
      {BirthAge ? <BirthAge className="about-age" /> : null}
      <div className="about-grid">
        <div
          className={`about-text${shownTag ? ' is-filtering' : ''}`}
          data-active={shownTag || undefined}
        >
          <p className="about-lead">
            <em>Software Engineer</em>
            <span className="about-lead-sub">
              specializing in{' '}
              <mark className="hl" data-tags="media product">media intensive web and native applications</mark>
              , with a research background in{' '}
              <mark className="hl" data-tags="ai">AI</mark>
              {' '}and{' '}
              <mark className="hl" data-tags="graphics">computer graphics</mark>.
            </span>
          </p>
          <p className="about-creds">
            Researched at{' '}
            <mark className="hl accent" data-tags="ai">Shanghai Jiao Tong University</mark>
            {' '}and graduated at{' '}
            <mark className="hl accent" data-tags="ai graphics">Politecnico di Milano</mark>.
          </p>
          <p className="about-body">
            My work spans{' '}
            <mark className="hl" data-tags="product">system architecture</mark>
            ,{' '}
            <mark className="hl" data-tags="product ui">product design</mark>
            ,{' '}
            <mark className="hl" data-tags="ui">interface engineering</mark>
            , and{' '}
            <mark className="hl" data-tags="graphics media">interactive motion</mark>.
          </p>
          <p className="about-body">
            I own delivery end to end:{' '}
            <mark className="hl" data-tags="product">product decisions</mark>
            ,{' '}
            <mark className="hl" data-tags="product">data modeling</mark>
            ,{' '}
            <mark className="hl" data-tags="ui">user experience and tracking</mark>
            , and{' '}
            <mark className="hl" data-tags="product">coordinating partner teams and freelancers</mark>.
          </p>
          <p className="about-aside">
            Off hours I work with{' '}
            <mark className="hl" data-tags="media">images and video</mark>
            , occasionally{' '}
            <mark className="hl" data-tags="graphics">3D</mark>
            . Open to remote (EU) or relocation across Europe.
          </p>
          <div className="about-tags" ref={tagsRef} role="group" aria-label="Highlight topics">
            {ABOUT_TAGS.map((t) => (
              <button
                key={t.id}
                type="button"
                className={`tag${pinnedTag === t.id ? ' is-active' : ''}${hoverTag === t.id ? ' is-hot' : ''}`}
                aria-pressed={pinnedTag === t.id}
                onClick={(e) => {
                  e.stopPropagation();
                  toggleTag(t.id);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onMouseEnter={() => { if (canHover()) setHoverTag(t.id); }}
                onMouseLeave={() => { if (canHover()) setHoverTag(null); }}
                data-cursor="hover"
              >
                {t.label}
              </button>
            ))}
          </div>
          <div className="about-cv">
            <a
              className="cv-btn primary"
              href="cv/Giovanni-Tommasi-CV.pdf"
              download="Giovanni-Tommasi-CV.pdf"
              data-cursor="hover"
            >
              <span className="cv-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 3v12" />
                  <path d="m7 11 5 5 5-5" />
                  <path d="M5 20h14" />
                </svg>
              </span>
              Download CV
            </a>
            <a
              className="cv-btn ghost"
              href="cv/Giovanni-Tommasi-CV.html"
              target="_blank"
              rel="noreferrer"
              data-cursor="hover"
            >
              View in browser
              <span className="cv-ico" aria-hidden="true">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </span>
            </a>
          </div>
        </div>
        <div className="about-portrait">
          <div className="frame">
            <img src="assets/portrait.jpg" alt="Giovanni Tommasi" width="683" height="683" decoding="async" />
          </div>
          <div className="corners" />
          <div className="caption">
            <span>Giovanni Tommasi · 1995</span>
            <span>MI / IT</span>
          </div>
        </div>
      </div>
    </section>
  );
};

const ExperienceBlock = () => {
  const data = window.CV_INFO;
  const [active, setActive] = React.useState(-1);
  return (
    <div className="exp-block" onMouseLeave={() => setActive(-1)}>
      <div className="exp-cards">
        {data.map((r, i) => (
          <div
            className={`exp-card${active === i ? ' active' : ''}`}
            key={r.company}
            onMouseEnter={() => setActive(i)}
            data-cursor="hover"
          >
            <span className="exp-period">{r.period}</span>
            <span className="exp-logo">
              {r.logo
                ? <img src={`assets/logos/${r.logo}`} alt={r.company} loading="lazy" width="96" height="60" />
                : <span className="exp-mono">{r.mono}</span>}
            </span>
            <span className="exp-card-foot">
              <span className="exp-company">{r.company}</span>
              <span className="exp-role">{r.role}</span>
            </span>
          </div>
        ))}
      </div>
      <div className={`exp-detail${active >= 0 ? ' open' : ''}`}>
        {active >= 0 && (
          <React.Fragment>
            <div className="exp-detail-head">
              <span>{data[active].company}</span>
              <span className="muted">{data[active].period}</span>
            </div>
            <ul className={`exp-points${data[active].points.length <= 2 ? ' one-col' : ''}`}>
              {data[active].points.map((p, i) => (
                <li key={i} dangerouslySetInnerHTML={{ __html: p }} />
              ))}
            </ul>
          </React.Fragment>
        )}
      </div>
    </div>
  );
};

const ExperienceSection = () => {
  return (
    <section id="experience" className="section">
      <div className="section-head">
        <span className="ix">(02) — Experience</span>
        <span className="ix">/02</span>
      </div>
      <h2 className="display">Roles &amp;<br/>responsibilities.</h2>
      <div className="stack">
        <ExperienceBlock />
      </div>
    </section>
  );
};

const ServicesSection = () => {
  return (
    <section id="services" className="section dark">
      <div className="section-head">
        <span className="ix">(03) — What I Do</span>
        <span className="ix">/03</span>
      </div>
      <h2 className="display">From idea<br/>to interface.</h2>
      <div className="services-list">
        {window.SERVICES.map((s, i) => (
          <div className="service-row" key={s.name} data-cursor="hover">
            <span className="ix">/0{i+1}</span>
            <span className="name">{s.name}</span>
            <span className="desc">{s.desc}</span>
            <span className="arrow">→</span>
          </div>
        ))}
      </div>
    </section>
  );
};

const ArchiveSection = () => {
  return (
    <section id="archive" className="section">
      <div className="section-head">
        <span className="ix">(04) — Archive</span>
        <span className="ix">/04</span>
      </div>
      <h2 className="display">Papers &amp;<br/>results.</h2>
      <div className="stack">
        <div className="docs-list">
          {window.DOCS.map((d) => (
            <a
              className="doc-row"
              key={d.title}
              href={d.file || d.href}
              target="_blank"
              rel="noreferrer"
              download={d.file ? "" : undefined}
              data-cursor="hover"
            >
              <span className="doc-icon" aria-hidden="true">
                {d.file ? (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 2.75h7L18 7.75V20.5a.75.75 0 0 1-.75.75H6.75A.75.75 0 0 1 6 20.5V3.5A.75.75 0 0 1 6.75 2.75Z" />
                    <path d="M13 2.75V8h5" />
                    <path d="M9 12.5h6M9 15.5h6M9 18.5h3.5" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M7 17 17 7" />
                    <path d="M8 7h9v9" />
                  </svg>
                )}
              </span>
              <span className="doc-main">
                <span className="doc-title">{d.title}</span>
                <span className="doc-desc" dangerouslySetInnerHTML={{ __html: d.desc }}></span>
              </span>
              <span className="doc-meta">
                <span className="doc-kind">{d.kind}</span>
                <span className="doc-year">{d.year}</span>
              </span>
              <span className="doc-action">{d.action}</span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
};

const StackSection = () => {
  return (
    <section id="stack" className="section">
      <div className="section-head">
        <span className="ix">(06) — Stack &amp; Tools</span>
        <span className="ix">/06</span>
      </div>
      <h2 className="display">Things I<br/>work with.</h2>
      <div className="stack">
        <div className="stack-groups">
          {window.TOOL_GROUPS.map((g) => (
            <div className="stack-group" key={g.label}>
              <div className="stack-label">{g.label}</div>
              <div className="stack-items">
                {g.items.map((t) => (
                  <a className="tool" key={t.name} href={t.url} target="_blank" rel="noreferrer" data-cursor="hover">
                    <span className="tool-logo"><img src={`assets/tools/${t.file}`} alt={t.name} loading="lazy" width="20" height="20" /></span>
                    <span className="tool-name">{t.name}</span>
                  </a>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

window.HeroSection = HeroSection;
window.AboutSection = AboutSection;
window.ExperienceBlock = ExperienceBlock;
window.ExperienceSection = ExperienceSection;
window.ServicesSection = ServicesSection;
window.ArchiveSection = ArchiveSection;
window.StackSection = StackSection;
