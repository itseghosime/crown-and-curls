<script lang="ts">
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';
  import { magnetic, prefersReducedMotion, smoothScroll } from '$lib/motion';

  const word = 'Crown & Curls';
  const letters = Array.from(word);
  const RING = 2 * Math.PI * 22;

  let footer: HTMLElement;
  let giant: HTMLElement;
  let scrolled = $state(0);

  onMount(() => {
    // Measure the page height only when it changes, not on every scroll event.
    let max = 0;
    const onScroll = () => {
      const value = max > 0 ? Math.min(1, window.scrollY / max) : 0;
      if (Math.abs(value - scrolled) > 0.002) scrolled = value;
    };
    const measure = () => {
      max = document.documentElement.scrollHeight - window.innerHeight;
      onScroll();
    };
    const pageSize = new ResizeObserver(measure);
    pageSize.observe(document.body);
    window.addEventListener('scroll', onScroll, { passive: true });
    measure();

    // A soft spotlight follows the pointer, and the giant letters lift and blush as it nears them.
    const fine = window.matchMedia('(pointer: fine)').matches && !prefersReducedMotion();
    const spans = Array.from(giant.querySelectorAll<HTMLElement>('span'));
    let raf = 0;
    const move = (event: PointerEvent) => {
      const box = footer.getBoundingClientRect();
      footer.style.setProperty('--mx', `${event.clientX - box.left}px`);
      footer.style.setProperty('--my', `${event.clientY - box.top}px`);
      if (!fine || raf) return;
      raf = requestAnimationFrame(() => {
        raf = 0;
        spans.forEach(span => {
          const r = span.getBoundingClientRect();
          const dx = event.clientX - (r.left + r.width / 2);
          const dy = event.clientY - (r.top + r.height / 2);
          const pull = Math.max(0, 1 - Math.hypot(dx, dy) / 340);
          span.style.setProperty('--pull', pull.toFixed(3));
        });
      });
    };
    const leave = () => spans.forEach(span => span.style.setProperty('--pull', '0'));
    footer.addEventListener('pointermove', move);
    footer.addEventListener('pointerleave', leave);
    return () => {
      window.removeEventListener('scroll', onScroll);
      pageSize.disconnect();
      footer.removeEventListener('pointermove', move);
      footer.removeEventListener('pointerleave', leave);
      cancelAnimationFrame(raf);
    };
  });

  function toTop() {
    const smooth = smoothScroll();
    if (smooth) smooth.scrollTo(0, { duration: 1.6 });
    else window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }
</script>

<footer class="site-footer" bind:this={footer}>
  <div class="footer-glow" aria-hidden="true"></div>

  <div class="shell footer-cta">
    <div>
      <p class="eyebrow">Ugbowo, Benin City</p>
      <h2>Your chair <em>is waiting.</em></h2>
    </div>
    <a class="footer-orb" href={resolve('/appointments')} {@attach magnetic(0.35)} data-cursor="Book">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="orb-ring" d="M60,60 m-47,0 a47,47 0 1,1 94,0 a47,47 0 1,1 -94,0" /></defs>
        <text><textPath href="#orb-ring">Request a booking · Request a booking · </textPath></text>
      </svg>
      <span>Book now</span>
    </a>
  </div>

  <div class="shell footer-grid">
    <nav aria-label="Explore">
      <p class="footer-label">Explore</p>
      <a href={resolve('/styles')}>All styles</a>
      <a href={resolve('/#styles')}>Signature styles</a>
      <a href={resolve('/#ritual')}>The ritual</a>
      <a href={resolve('/gallery')}>Gallery</a>
    </nav>
    <nav aria-label="Booking">
      <p class="footer-label">Booking</p>
      <a href={resolve('/appointments')}>Request a booking</a>
      <a href={resolve('/appointments')}>Change or cancel</a>
      <a href={resolve('/visit')}>Visit &amp; help</a>
    </nav>
    <div>
      <p class="footer-label">The salon</p>
      <p>Ugbowo, Benin City</p>
      <p>A stylist confirms every appointment after checking the diary.</p>
    </div>
    <button class="footer-top" type="button" onclick={toTop} aria-label="Back to top">
      <svg viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r="22" class="footer-top-track" />
        <circle
          cx="24"
          cy="24"
          r="22"
          class="footer-top-ring"
          style:stroke-dasharray={RING}
          style:stroke-dashoffset={RING * (1 - scrolled)}
        />
      </svg>
      <span aria-hidden="true">↑</span>
    </button>
  </div>

  <p class="footer-giant" bind:this={giant} aria-label="Crown and Curls">
    {#each letters as letter, index (index)}<span aria-hidden="true" class:amp={letter === '&'}>
        {letter === ' ' ? ' ' : letter}
      </span>{/each}
  </p>

  <div class="shell footer-base">
    <small>© Crown &amp; Curls · Capstone simulation</small>
    <small>AI-generated imagery and film</small>
  </div>
</footer>
