<script lang="ts">
  import { onMount } from 'svelte';
  import { easeInOut, easeOut, finishIntro, introHasPlayed, prefersReducedMotion } from '$lib/motion';

  // A rose ring draws as the hero video loads, then the overlay opens like an iris onto the page.
  // Only a full page load shows it. Client-side navigation skips it.
  let visible = $state(!introHasPlayed());
  let progress = $state(0);
  let overlay = $state<HTMLElement>();

  const RING = 2 * Math.PI * 46;

  onMount(() => {
    if (!visible) return;
    if (prefersReducedMotion()) {
      visible = false;
      finishIntro();
      return;
    }
    document.documentElement.classList.add('is-loading');
    const start = performance.now();
    const minimum = 1500;
    let raf = 0;

    // Wait for the hero video to have enough data to play, otherwise for the document.
    const video = document.querySelector<HTMLVideoElement>('video[data-hero]');
    const ready = () => (video ? Math.min(1, video.readyState / 3) : document.readyState === 'complete' ? 1 : 0.6);

    const loading = (time: number) => {
      const elapsed = time - start;
      const timeShare = Math.min(1, elapsed / minimum);
      progress = Math.min(easeOut(timeShare), ready() * 0.9 + timeShare * 0.1);
      if (timeShare >= 1 && (ready() >= 1 || elapsed > 4000)) {
        progress = 1;
        open(time);
        return;
      }
      raf = requestAnimationFrame(loading);
    };

    function open(from: number) {
      finishIntro();
      document.documentElement.classList.remove('is-loading');
      const duration = 1500;
      const step = (time: number) => {
        const t = Math.min(1, (time - from) / duration);
        overlay?.style.setProperty('--iris', `${easeInOut(t) * 120}vmax`);
        overlay?.style.setProperty('--fade', `${1 - easeOut(Math.max(0, t - 0.1) / 0.5)}`);
        if (t < 1) raf = requestAnimationFrame(step);
        else visible = false;
      };
      raf = requestAnimationFrame(step);
    }

    raf = requestAnimationFrame(loading);
    return () => {
      cancelAnimationFrame(raf);
      document.documentElement.classList.remove('is-loading');
    };
  });
</script>

{#if visible}
  <div class="leader" bind:this={overlay} aria-hidden="true">
    <div class="leader-chrome">
      <p class="leader-top"><span>Hair salon</span><span>Ugbowo, Benin City</span></p>
      <div class="leader-ring">
        <svg viewBox="0 0 100 100">
          <circle class="leader-track" cx="50" cy="50" r="46" />
          <circle class="leader-arc" cx="50" cy="50" r="46" style:stroke-dasharray={RING} style:stroke-dashoffset={RING * (1 - progress)} />
        </svg>
        <p class="leader-title">Crown <em>&amp;</em> Curls</p>
      </div>
      <p class="leader-bottom">
        <span>Braids · Wigs · Natural hair</span><span class="leader-tc">{String(Math.round(progress * 100)).padStart(3, '0')}</span>
      </p>
    </div>
  </div>
{/if}
