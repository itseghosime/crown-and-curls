import type Lenis from 'lenis';
import type { Attachment } from 'svelte/attachments';

/** True when the visitor prefers reduced motion. Safe to call on the server. */
export function prefersReducedMotion() {
  return typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

const finePointer = () => window.matchMedia('(pointer: fine)').matches;

export const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
export const lerp = (from: number, to: number, amount: number) => from + (to - from) * amount;
/** Maps value from [start, end] to [0, 1] and clamps it. */
export const range = (value: number, start: number, end: number) => clamp((value - start) / (end - start));
export const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
export const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Height of a pinned section's sticky stage. Measured from the stage itself (100svh), not
 * `window.innerHeight`, which changes as a phone's address bar slides away and made scenes jump.
 */
function stageHeight(section: HTMLElement) {
  const stage = section.firstElementChild as HTMLElement | null;
  return stage?.offsetHeight || window.innerHeight;
}

/** Scroll progress of a tall section whose child sticks to the viewport: 0 at its top, 1 when its end reaches the bottom. */
export function pinProgress(section: HTMLElement) {
  const bounds = section.getBoundingClientRect();
  const travel = bounds.height - stageHeight(section);
  return travel > 0 ? clamp(-bounds.top / travel) : 0;
}

/** Scrolls the page so a pinned section sits at `progress` (0–1), smoothly where allowed. */
export function scrollToPin(section: HTMLElement, progress: number, duration = 1.2) {
  const top = section.getBoundingClientRect().top + window.scrollY;
  const target = top + progress * (section.offsetHeight - stageHeight(section));
  if (smooth) smooth.scrollTo(target, { duration });
  else window.scrollTo({ top: target, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
}

/**
 * Runs `frame` on animation frames while `node` is near the viewport, but only when something
 * changes: a scroll or resize wakes it, and it keeps going only while `frame` returns `true`
 * (for example while an eased value is still settling). Idle scenes cost nothing, which keeps
 * phones smooth and saves battery.
 */
export function whileVisible(node: Element, frame: (time: number) => boolean | void) {
  let raf = 0;
  let visible = false;
  const loop = (time: number) => {
    raf = 0;
    if (visible && frame(time) === true) raf = requestAnimationFrame(loop);
  };
  const wake = () => {
    if (visible && !raf) raf = requestAnimationFrame(loop);
  };
  const observer = new IntersectionObserver(
    ([entry]) => {
      visible = entry.isIntersecting;
      wake();
    },
    { rootMargin: '25% 0px' }
  );
  observer.observe(node);
  window.addEventListener('scroll', wake, { passive: true });
  window.addEventListener('resize', wake, { passive: true });
  return () => {
    observer.disconnect();
    window.removeEventListener('scroll', wake);
    window.removeEventListener('resize', wake);
    cancelAnimationFrame(raf);
    visible = false;
  };
}

let smooth: Lenis | undefined;
export const setSmoothScroll = (instance: Lenis | undefined) => (smooth = instance);
export const smoothScroll = () => smooth;

/* The intro curtain plays once per full page load. */
let introDone = false;
export function finishIntro() {
  introDone = true;
}
export const introHasPlayed = () => introDone;

/** Attachment: pulls an element gently towards a fine pointer. `{@attach magnetic(0.35)}` */
export function magnetic(strength = 0.28): Attachment<HTMLElement> {
  return node => {
    if (prefersReducedMotion() || !finePointer()) return;
    const move = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left - rect.width / 2) * strength;
      const y = (event.clientY - rect.top - rect.height / 2) * strength;
      node.style.transform = `translate(${x}px, ${y}px)`;
    };
    const leave = () => (node.style.transform = '');
    node.classList.add('magnetic');
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', leave);
    return () => {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
    };
  };
}

/** Attachment: tilts an element in 3D towards a fine pointer, with a moving highlight. `{@attach tilt(4)}` */
export function tilt(max = 7): Attachment<HTMLElement> {
  return node => {
    if (prefersReducedMotion() || !finePointer()) return;
    node.classList.add('tilt');
    const move = (event: PointerEvent) => {
      const rect = node.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      node.style.setProperty('--tilt-x', `${(0.5 - y) * max * 2}deg`);
      node.style.setProperty('--tilt-y', `${(x - 0.5) * max * 2}deg`);
      node.style.setProperty('--glare-x', `${x * 100}%`);
      node.style.setProperty('--glare-y', `${y * 100}%`);
      node.classList.add('tilt-active');
    };
    const leave = () => {
      node.style.setProperty('--tilt-x', '0deg');
      node.style.setProperty('--tilt-y', '0deg');
      node.classList.remove('tilt-active');
    };
    node.addEventListener('pointermove', move);
    node.addEventListener('pointerleave', leave);
    return () => {
      node.removeEventListener('pointermove', move);
      node.removeEventListener('pointerleave', leave);
    };
  };
}

/** Attachment: lights each `.word` inside the node in reading order as it scrolls through the viewport. `{@attach scrollLight}` */
export const scrollLight: Attachment<HTMLElement> = node => {
  const words = Array.from(node.querySelectorAll<HTMLElement>('.word'));
  if (prefersReducedMotion()) {
    words.forEach(word => word.style.setProperty('--lit', '1'));
    return;
  }
  const lit = words.map(() => '');
  return whileVisible(node, () => {
    const rect = node.getBoundingClientRect();
    // From the block's top at 85% of the viewport to its bottom at 45%.
    const progress = clamp((window.innerHeight * 0.85 - rect.top) / (rect.height + window.innerHeight * 0.4));
    words.forEach((word, index) => {
      const value = clamp((progress - index / words.length) * words.length * 0.35 + 0.15).toFixed(2);
      if (value === lit[index]) return;
      lit[index] = value;
      word.style.setProperty('--lit', value);
    });
  });
};

/** Attachment for a photo frame: the img inside drifts against the scroll for a little depth. `{@attach drift(6)}` */
export function drift(amount = 8): Attachment<HTMLElement> {
  return node => {
    const img = node.querySelector('img');
    if (!img || prefersReducedMotion()) return;
    img.style.scale = `${1 + amount / 50}`;
    let last = '';
    return whileVisible(node, () => {
      const rect = node.getBoundingClientRect();
      const offset = clamp((rect.top + rect.height / 2) / window.innerHeight, -0.5, 1.5) - 0.5;
      const value = `0 ${(offset * amount).toFixed(2)}%`;
      if (value !== last) img.style.translate = last = value;
    });
  };
}
