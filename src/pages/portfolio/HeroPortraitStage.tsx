import { useCallback, useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react';
import portraitUrl from '../../../assets/portrait.jpg';
import {
  BRICK_ICONS,
  BrickIconStage,
  TILED_PALETTES,
  TiledMediaCanvas,
  type BrickIconId,
  type BrickTone,
} from '../../components/bricks';

const HERO_PALETTES: readonly (readonly BrickTone[])[] = [
  ['cobalt-ink', 'electric-violet', 'bubble-pink', 'cyan-pulse', 'obsidian', 'sun-amber'],
  ['petrol-teal', 'obsidian', 'sun-amber', 'warm-tan', 'cobalt-ink', 'cyan-pulse'],
  ['plum-maroon', 'electric-violet', 'bubble-pink', 'warm-tan', 'obsidian', 'aws-tangerine'],
  ['obsidian', 'cobalt-ink', 'petrol-teal', 'volt-lime', 'sun-amber', 'warm-tan'],
];

const STAIRCASE_ICONS: readonly BrickIconId[] = [
  'react', 'python', 'swift', 'threejs', 'node', 'ai', 'css', 'javascript',
];

const MICRO_ICONS: readonly BrickIconId[] = ['typescript', 'webgl', 'figma', 'vite'];

const STAIRCASE_SLOTS = [
  { x: 0, y: 1.5, span: 2, revealAt: 0 },
  { x: 2, y: 1.5, span: 2, revealAt: 1 },
  { x: 1, y: 0.5, span: 1, revealAt: 2 },
  { x: 2, y: 0.5, span: 1, revealAt: 3 },
  { x: 0.5, y: 0, span: 0.5, revealAt: 4 },
  { x: 2, y: 0, span: 0.5, revealAt: 5 },
] as const;

const PORTRAIT_CYCLE = [0, 1, 2, 0, 1, 3] as const;

export function HeroPortraitStage() {
  const [waveTick, setWaveTick] = useState(3);
  const [scanKey, setScanKey] = useState(0);
  const [scanning, setScanning] = useState(false);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const inViewRef = useRef(true);
  const scanTimerRef = useRef<number | null>(null);
  const scanningRef = useRef(false);

  const [reducedMotion] = useState(
    () =>
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  const stopScan = useCallback(() => {
    if (scanTimerRef.current !== null) {
      window.clearTimeout(scanTimerRef.current);
      scanTimerRef.current = null;
    }
    scanningRef.current = false;
    setScanning(false);
  }, []);

  const triggerScan = useCallback(() => {
    if (reducedMotion || scanningRef.current || !inViewRef.current || document.hidden) return;
    scanningRef.current = true;
    setScanKey((k) => k + 1);
    setScanning(true);
    scanTimerRef.current = window.setTimeout(stopScan, 2600);
  }, [reducedMotion, stopScan]);

  useEffect(() => {
    if (reducedMotion) return;
    const node = stageRef.current;
    const io =
      node && typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              const visible = entries.some((e) => e.isIntersecting);
              inViewRef.current = visible;
              if (!visible && scanningRef.current) stopScan();
            },
            { rootMargin: '80px' }
          )
        : null;
    if (node && io) io.observe(node);

    const onVisibility = () => {
      if (document.hidden && scanningRef.current) stopScan();
    };
    document.addEventListener('visibilitychange', onVisibility);

    const waveId = window.setInterval(() => {
      if (inViewRef.current && !document.hidden) setWaveTick((t) => t + 1);
    }, 780);
    const firstScanId = window.setTimeout(triggerScan, 1400);
    const scanLoopId = window.setInterval(triggerScan, 6200);
    return () => {
      io?.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      window.clearInterval(waveId);
      window.clearTimeout(firstScanId);
      window.clearInterval(scanLoopId);
      stopScan();
    };
  }, [reducedMotion, stopScan, triggerScan]);

  const phase = waveTick % 8;
  const cycleNum = Math.floor(waveTick / 8);
  const tones = HERO_PALETTES[cycleNum % HERO_PALETTES.length];
  const portraitSlotIdx = reducedMotion ? 0 : PORTRAIT_CYCLE[cycleNum % PORTRAIT_CYCLE.length];
  const anchorIdx = portraitSlotIdx === 0 ? 1 : 0;

  const onKey = (e: KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      triggerScan();
    }
  };

  return (
    <div
      ref={stageRef}
      className="pf-portrait-stage"
      onMouseEnter={triggerScan}
      onClick={triggerScan}
      onKeyDown={onKey}
      role="button"
      tabIndex={0}
      aria-label="Portrait of Giovanni Tommasi inside kinetic staircase Tech Bricks"
      data-cursor="chip"
    >
      {STAIRCASE_SLOTS.map((slot, idx) => {
        const isPortrait = idx === portraitSlotIdx;
        const isMicro = slot.span < 1;
        const visible = reducedMotion
          ? idx === 0 || idx === 1 || idx === 2
          : idx === anchorIdx || (phase >= slot.revealAt && phase < 7);
        const tone = tones[(idx + cycleNum) % tones.length];
        const iconId = isMicro
          ? MICRO_ICONS[(cycleNum + (idx - 4)) % MICRO_ICONS.length]
          : STAIRCASE_ICONS[(cycleNum * 2 + idx) % STAIRCASE_ICONS.length];

        const style: CSSProperties = {
          width: `calc(var(--hero-unit) * ${slot.span})`,
          height: `calc(var(--hero-unit) * ${slot.span})`,
          left: `calc(var(--hero-unit) * ${slot.x})`,
          top: `calc(var(--hero-unit) * ${slot.y})`,
          transform: `scale(${visible ? 1 : 0})`,
          opacity: visible ? 1 : 0,
          transformOrigin: idx % 2 === 0 ? 'bottom left' : 'bottom right',
          transitionDelay: `${idx * 55}ms`,
          ...(isPortrait
            ? {}
            : { background: `var(--brick-${tone}-bg)`, color: `var(--brick-${tone}-fg)` }),
        };

        return (
          <span
            key={idx}
            className={`pf-portrait-tile${isPortrait ? ' pf-portrait-tile--photo' : ''}${isMicro ? ' pf-portrait-tile--micro' : ''}`}
            style={style}
            title={isPortrait ? 'Giovanni Tommasi' : BRICK_ICONS[iconId].label}
            aria-hidden={!isPortrait}
          >
            {isPortrait ? (
              <>
                <img
                  src={portraitUrl}
                  alt="Portrait of Giovanni Tommasi"
                  className="koto-photo-slot"
                  style={{ objectPosition: 'center 20%' }}
                  width={683}
                  height={683}
                  fetchPriority="high"
                  decoding="async"
                />
                {scanning && !reducedMotion && visible && (
                  <div key={scanKey} className="pf-portrait-scan" aria-hidden="true">
                    <TiledMediaCanvas
                      imageSrc={portraitUrl}
                      paletteIndex={scanKey % TILED_PALETTES.length}
                      tileSize={11}
                      playing={scanning}
                      rowScan
                      onScanComplete={stopScan}
                      aspectRatio="1 / 1"
                      alt=""
                    />
                  </div>
                )}
              </>
            ) : (
              <BrickIconStage icon={iconId} animationSeed={idx} />
            )}
          </span>
        );
      })}
    </div>
  );
}
