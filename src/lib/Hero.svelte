<script lang="ts">
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';
  import videoLarge from '../../images/video/hero-desktop.mp4';
  import videoSmall from '../../images/video/hero-mobile.mp4';
  import poster from '../../images/video/hero-poster.webp';
  import braids from '../../images/knotless-braids.webp';
  import wig from '../../images/editorial-wigs.webp';
  import curls from '../../images/editorial-natural.webp';
  import updo from '../../images/braided-updo.webp';
  import { magnetic, prefersReducedMotion } from '$lib/motion';

  const faces = [braids, wig, curls, updo];

  let video: HTMLVideoElement;

  onMount(() => {
    // The film is ambient: no controls. It plays only while the hero is on screen, and reduced
    // motion keeps the still poster instead.
    if (prefersReducedMotion()) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {});
        else video.pause();
      },
      { threshold: 0.15 }
    );
    observer.observe(video);
    return () => observer.disconnect();
  });
</script>

<section class="hero" aria-labelledby="hero-title">
  <div class="hero-media">
    <video
      bind:this={video}
      muted
      loop
      playsinline
      disablepictureinpicture
      preload="auto"
      {poster}
      data-hero
      aria-hidden="true"
      tabindex="-1"
    >
      <source src={videoSmall} type="video/mp4" media="(max-width: 900px)" />
      <source src={videoLarge} type="video/mp4" />
    </video>
  </div>

  <div class="shell hero-inner">
    <div class="hero-main">
      <h1 id="hero-title">Crowned <em>by hand.</em></h1>
      <div class="hero-actions">
        <a class="button hero-book" href={resolve('/appointments')} {@attach magnetic()}>
          Book appointment <span aria-hidden="true">→</span>
        </a>
        <a class="hero-link" href={resolve('/styles')}>Explore styles</a>
      </div>
    </div>

    <div class="hero-foot">
      <p class="hero-kicker">Hair salon · Ugbowo, Benin City</p>
      <a class="hero-chip" href={resolve('/styles')}>
        <span class="hero-faces" aria-hidden="true">
          {#each faces as face (face)}<img src={face} alt="" width="40" height="40" />{/each}
        </span>
        <span>10 service families, braids to bridal</span>
      </a>
      <p class="hero-credit">AI-generated film</p>
    </div>
  </div>
</section>
