import { useEffect } from 'react';

/** Presentation-only depth; individual rotation composes with scroll-reveal transforms. */
export function useGlassDepth(root: HTMLElement | null) {
  useEffect(() => {
    if (!root) return;
    const shell = root.closest<HTMLElement>('[data-theme]');
    if (!shell) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const desktop = window.matchMedia('(hover: hover) and (pointer: fine)');
    const cards = '.balance-panel, .vault-preview, .streak-preview, .summary-item, .theme-item, .temptation-item, .daily-pulse, .plan-launch, main > details.border';
    let active: HTMLElement | null = null;
    let frame = 0;
    const reset = () => {
      active?.style.removeProperty('--glass-rotation');
      active = null;
    };
    const move = (event: PointerEvent) => {
      if (reduced.matches || !desktop.matches || event.pointerType !== 'mouse') return;
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>(cards) : null;
      if (!card || !root.contains(card)) { reset(); return; }
      if (active !== card) reset();
      active = card;
      const rect = card.getBoundingClientRect();
      const x = Math.max(-1, Math.min(1, (event.clientX - rect.left) / rect.width * 2 - 1));
      const y = Math.max(-1, Math.min(1, (event.clientY - rect.top) / rect.height * 2 - 1));
      const angle = Math.hypot(x, y) * 2;
      card.style.setProperty('--glass-rotation', angle < 0.01 ? '1 0 0 0deg' : `${-y} ${x} 0 ${angle}deg`);
    };
    const paint = () => {
      frame = 0;
      shell.style.setProperty('--ambient-depth', `${Math.min(window.scrollY * 0.035, 90)}px`);
    };
    const scroll = () => { if (!frame && !reduced.matches) frame = requestAnimationFrame(paint); };
    const preference = () => {
      reset();
      if (reduced.matches) shell.style.removeProperty('--ambient-depth');
      else scroll();
    };
    scroll();
    root.addEventListener('pointermove', move, { passive: true });
    root.addEventListener('pointerleave', reset);
    window.addEventListener('scroll', scroll, { passive: true });
    reduced.addEventListener('change', preference);
    desktop.addEventListener('change', reset);
    return () => {
      reset();
      cancelAnimationFrame(frame);
      shell.style.removeProperty('--ambient-depth');
      root.removeEventListener('pointermove', move);
      root.removeEventListener('pointerleave', reset);
      window.removeEventListener('scroll', scroll);
      reduced.removeEventListener('change', preference);
      desktop.removeEventListener('change', reset);
    };
  }, [root]);
}