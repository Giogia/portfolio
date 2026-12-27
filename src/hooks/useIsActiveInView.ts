import { useEffect, useState, type RefObject } from 'react';

type VisibilityListener = () => void;
type InViewCallback = (inView: boolean) => void;

interface ObserverPoolEntry {
  io: IntersectionObserver;
  callbacks: Map<Element, InViewCallback>;
}

const visibilityListeners = new Set<VisibilityListener>();
let visibilityAttached = false;

function handleVisibilityChange() {
  visibilityListeners.forEach((listener) => listener());
}

function subscribeVisibility(listener: VisibilityListener): () => void {
  visibilityListeners.add(listener);
  if (!visibilityAttached && typeof document !== 'undefined') {
    document.addEventListener('visibilitychange', handleVisibilityChange);
    visibilityAttached = true;
  }
  return () => {
    visibilityListeners.delete(listener);
    if (visibilityListeners.size === 0 && visibilityAttached && typeof document !== 'undefined') {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      visibilityAttached = false;
    }
  };
}

const observerPool = new Map<string, ObserverPoolEntry>();

function observeElement(
  el: Element,
  rootMargin: string,
  callback: InViewCallback
): () => void {
  let entry = observerPool.get(rootMargin);
  if (!entry) {
    const callbacks = new Map<Element, InViewCallback>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((item) => {
          callbacks.get(item.target)?.(item.isIntersecting);
        });
      },
      { rootMargin }
    );
    entry = { io, callbacks };
    observerPool.set(rootMargin, entry);
  }

  entry.callbacks.set(el, callback);
  entry.io.observe(el);

  return () => {
    const current = observerPool.get(rootMargin);
    if (!current) return;
    current.callbacks.delete(el);
    current.io.unobserve(el);
    if (current.callbacks.size === 0) {
      current.io.disconnect();
      observerPool.delete(rootMargin);
    }
  };
}

export function useIsActiveInView<T extends Element>(
  ref: RefObject<T | null>,
  enabled = true,
  rootMargin = '80px'
): boolean {
  const [inView, setInView] = useState(true);
  const [visible, setVisible] = useState(() =>
    typeof document === 'undefined' ? true : document.visibilityState === 'visible'
  );

  useEffect(() => {
    if (!enabled) return;
    setVisible(typeof document === 'undefined' ? true : document.visibilityState === 'visible');
    return subscribeVisibility(() => {
      setVisible(document.visibilityState === 'visible');
    });
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') {
      setInView(true);
      return;
    }
    return observeElement(node, rootMargin, setInView);
  }, [ref, enabled, rootMargin]);

  return enabled && inView && visible;
}
