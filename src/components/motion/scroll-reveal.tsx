import { animate, inView, motion, useReducedMotion, type HTMLMotionProps } from 'framer-motion';
import { useEffect } from 'react';

const hidden = { opacity: 0, y: 18, filter: 'blur(6px)' };
const shown = { opacity: 1, y: 0, filter: 'blur(0px)' };
const ease = [0.22, 1, 0.36, 1] as const;

/** Fades children in with an upward slide and blur-to-sharp, replaying on scroll down and up. */
export function ScrollReveal({ delay = 0, children, ...props }: HTMLMotionProps<'div'> & { delay?: number }) {
  const reduced = useReducedMotion();
  if (reduced) return <motion.div {...props}>{children}</motion.div>;
  return <motion.div initial={hidden} whileInView={shown} viewport={{ once: false, amount: 0.2 }}
    transition={{ duration: 0.6, ease, delay }} {...props}>{children}</motion.div>;
}

const targets = 'section, aside, .daily-pulse, .summary-item, .theme-item, .expense-row, .insight-row, .temptation-item, .quick-grid > *, .wealth-metrics > div';

/** Applies the same reveal to cards, lists and sections inside a container, staggered by sibling order. */
export function useScrollReveal(root: HTMLElement | null) {
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!root || reduced || typeof window === 'undefined') return;
    const seen = new WeakSet<Element>();
    const stops: (() => void)[] = [];
    const attach = () => root.querySelectorAll<HTMLElement>(targets).forEach(el => {
      if (seen.has(el) || el.closest('[role="dialog"]')) return;
      seen.add(el);
      const siblings = el.parentElement ? Array.from(el.parentElement.children).filter(c => c.matches(targets)) : [];
      const delay = Math.min(Math.max(0, siblings.indexOf(el)), 8) * 0.06;
      Object.assign(el.style, { opacity: '0', transform: 'translateY(18px)', filter: 'blur(6px)' });
      stops.push(inView(el, () => {
        animate(el, shown, { duration: 0.6, ease, delay });
        return () => { animate(el, hidden, { duration: 0.35, ease }); };
      }, { amount: 0.2 }));
    });
    attach();
    const observer = new MutationObserver(attach);
    observer.observe(root, { childList: true, subtree: true });
    return () => { observer.disconnect(); stops.forEach(stop => stop()); };
  }, [root, reduced]);
}
