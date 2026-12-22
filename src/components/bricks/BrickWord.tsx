import { useCallback, useEffect, useRef, useState } from 'react';
import { TechBrick } from './TechBrick';
import { BRICK_ICON_LIST, type BrickCategory, type BrickIconId } from './brickIcons';
import { BRICK_TRIADS, type BrickTone, type BrickTriadId } from './brickPalettes';
import './bricks.css';

export interface BrickSwap {
  icon: BrickIconId;
  category?: BrickCategory;
  tone?: BrickTone;
}

export type BrickWordMode = 'wave' | 'typewriter';

export interface BrickWordProps {
  text: string;
  /** 'wave' sweeps a zero-jitter brick ripple over the word; 'typewriter' types text in with a leading brick cursor. */
  mode?: BrickWordMode;
  /** Interaction on hover after entrance ('wave' sweeps bricks without hiding text; 'replay' replays mode; 'none' off). */
  hoverMode?: 'wave' | 'replay' | 'none';
  triad?: BrickTriadId;
  stepMs?: number;
  startDelayMs?: number;
  repeatMs?: number;
  swaps?: Record<number, BrickIconId | BrickSwap>;
  as?: 'span' | 'h1' | 'h2' | 'h3' | 'p';
  className?: string;
}

interface PassState {
  phase: 'pre' | 'running' | 'idle';
  runMode: BrickWordMode;
  cursor: number;
}

function safeIdx(i: number, len: number): number {
  return ((i % len) + len) % len;
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

export function BrickWord({
  text,
  mode = 'wave',
  hoverMode = 'wave',
  triad = 'aws-deployed',
  stepMs,
  startDelayMs = 140,
  repeatMs = 0,
  as = 'span',
  className = '',
}: BrickWordProps) {
  const Tag = as;
  const rootRef = useRef<HTMLElement | null>(null);
  const [pass, setPass] = useState<PassState>(() =>
    mode === 'typewriter' && !prefersReducedMotion()
      ? { phase: 'pre', runMode: 'typewriter', cursor: 0 }
      : { phase: 'idle', runMode: mode, cursor: -1 }
  );
  const rafRef = useRef<number | null>(null);
  const activeRef = useRef(false);

  const stopPass = useCallback(() => {
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    activeRef.current = false;
  }, []);

  const startPass = useCallback(
    (runMode: BrickWordMode) => {
      const total = Array.from(text).length;
      if (activeRef.current || total === 0) return;
      if (prefersReducedMotion()) {
        setPass({ phase: 'idle', runMode, cursor: -1 });
        return;
      }

      activeRef.current = true;
      const perChar = stepMs ?? (runMode === 'typewriter' ? 84 : 78);
      const totalSteps = total + 2;
      const t0 = performance.now();
      let lastCursor = -999;

      const tick = (now: number) => {
        const rawStep = Math.max(0, Math.floor((now - t0) / perChar));
        if (rawStep >= totalSteps) {
          stopPass();
          setPass({ phase: 'idle', runMode, cursor: -1 });
          return;
        }
        if (rawStep !== lastCursor) {
          lastCursor = rawStep;
          setPass({ phase: 'running', runMode, cursor: rawStep });
        }
        rafRef.current = window.requestAnimationFrame(tick);
      };

      rafRef.current = window.requestAnimationFrame(tick);
    },
    [stepMs, stopPass, text]
  );

  useEffect(() => {
    if (prefersReducedMotion()) {
      setPass({ phase: 'idle', runMode: mode, cursor: -1 });
      return;
    }

    const el = rootRef.current;
    let startId: number | null = null;
    let loopId: number | null = null;
    let triggered = false;

    const arm = () => {
      if (triggered) return;
      triggered = true;
      startId = window.setTimeout(() => startPass(mode), startDelayMs);
      if (repeatMs > 0) {
        loopId = window.setInterval(() => {
          if (!document.hidden) startPass(mode === 'typewriter' ? 'wave' : mode);
        }, repeatMs);
      }
    };

    if (!el || !('IntersectionObserver' in window)) {
      arm();
    } else {
      const io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            arm();
            io.disconnect();
          }
        },
        { threshold: 0.15 }
      );
      io.observe(el);
      return () => {
        io.disconnect();
        if (startId !== null) window.clearTimeout(startId);
        if (loopId !== null) window.clearInterval(loopId);
        stopPass();
      };
    }

    return () => {
      if (startId !== null) window.clearTimeout(startId);
      if (loopId !== null) window.clearInterval(loopId);
      stopPass();
    };
  }, [mode, repeatMs, startDelayMs, startPass, stopPass]);

  const tones = BRICK_TRIADS[triad].tones;
  const chars = Array.from(text);

  return (
    <Tag
      ref={rootRef as never}
      className={`brick-word ${className}`.trim()}
      aria-label={text}
      onMouseEnter={() => {
        if (hoverMode !== 'none' && pass.phase === 'idle') {
          startPass(hoverMode === 'replay' ? mode : 'wave');
        }
      }}
      onClick={() => startPass(mode)}
    >
      <span className="brick-word__visual" aria-hidden="true">
        {pass.phase === 'idle' ? (
          text
        ) : pass.phase === 'pre' ? (
          <span className="brick-word__type-wrap">
            <span className="brick-word__sizer">{text}</span>
          </span>
        ) : pass.runMode === 'typewriter' ? (
          <span className="brick-word__type-wrap">
            <span className="brick-word__sizer">{text}</span>
            <span className="brick-word__type-live">
              <span>{chars.slice(0, Math.min(chars.length, pass.cursor)).join('')}</span>
              {pass.cursor < chars.length && (
                <TechBrick
                  icon={BRICK_ICON_LIST[safeIdx(pass.cursor, BRICK_ICON_LIST.length)].id}
                  tone={tones[safeIdx(pass.cursor, tones.length)]}
                  size="inline"
                  decorative
                />
              )}
            </span>
          </span>
        ) : (
          chars.map((char, idx) => {
            if (char === ' ') return <span key={idx}> </span>;
            const dist = pass.cursor - idx;
            if (dist < 0 || dist >= 2) return <span key={idx}>{char}</span>;
            return (
              <TechBrick
                key={idx}
                icon={BRICK_ICON_LIST[safeIdx(idx, BRICK_ICON_LIST.length)].id}
                tone={tones[safeIdx(idx, tones.length)]}
                size="inline"
                decorative
              />
            );
          })
        )}
      </span>
    </Tag>
  );
}
