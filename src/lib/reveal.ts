import type { Attachment } from 'svelte/attachments';

/**
 * Attachment: fades and lifts an element in the first time it scrolls into view. Elements already
 * on screen at load, and visitors who prefer reduced motion, see it straight away. `{@attach reveal}`
 */
export const reveal: Attachment<HTMLElement> = node => {
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (node.getBoundingClientRect().top < window.innerHeight) return;

  node.classList.add('reveal-pending');
  const observer = new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) return;
      node.classList.replace('reveal-pending', 'reveal-entered');
      observer.disconnect();
    },
    { threshold: 0.12 }
  );
  observer.observe(node);
  return () => observer.disconnect();
};
