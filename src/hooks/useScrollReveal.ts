import { useEffect } from 'react';

export function useScrollReveal(triggerKey?: string | number): void {
  useEffect(() => {
    if (
      typeof window === 'undefined' ||
      !('IntersectionObserver' in window) ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const els = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
    const pending: HTMLElement[] = [];

    els.forEach((el) => {
      if (el.classList.contains('in')) return;
      if (el.getBoundingClientRect().top <= window.innerHeight * 0.98) {
        el.classList.add('in');
      } else {
        el.classList.add('reveal-pending');
        pending.push(el);
      }
    });

    if (pending.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove('reveal-pending');
            entry.target.classList.add('in');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.01, rootMargin: '0px' }
    );

    pending.forEach((el) => observer.observe(el));

    return () => {
      observer.disconnect();
      pending.forEach((el) => el.classList.remove('reveal-pending'));
    };
  }, [triggerKey]);
}
