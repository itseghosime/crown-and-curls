<script lang="ts">
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';
  import { afterNavigate, onNavigate } from '$app/navigation';
  import { page } from '$app/state';
  import Lenis from 'lenis';
  import 'lenis/dist/lenis.css';
  import Preloader from '$lib/Preloader.svelte';
  import Cursor from '$lib/Cursor.svelte';
  import Footer from '$lib/Footer.svelte';
  import SalonChat from '$lib/SalonChat.svelte';
  import { magnetic, prefersReducedMotion, setSmoothScroll, smoothScroll } from '$lib/motion';

  let { children } = $props();

  let menuOpen = $state(false);
  let scrolled = $state(false);
  let hidden = $state(false);
  let overHero = $state(false);
  let home = $derived(page.url.pathname === '/');

  // Editorial bar: links left, wordmark centred, visit and booking right.
  const leftLinks = [
    { href: resolve('/styles'), label: 'Styles' },
    { href: resolve('/#ritual'), label: 'The ritual' },
    { href: resolve('/gallery'), label: 'Gallery' }
  ];
  const menuLinks = [
    { href: resolve('/'), label: 'Home' },
    ...leftLinks,
    { href: resolve('/visit'), label: 'Visit' },
    { href: resolve('/appointments'), label: 'Book now' }
  ];

  const isCurrent = (href: string) =>
    href === '/' ? page.url.pathname === '/' : !href.includes('#') && page.url.pathname.startsWith(href);

  onMount(() => {
    let lenis: Lenis | undefined;
    let raf = 0;
    if (!prefersReducedMotion()) {
      lenis = new Lenis({
        lerp: 0.085,
        wheelMultiplier: 0.95,
        anchors: { offset: -72 },
        // Botpress renders its own scrollable chat outside the local dialog.
        prevent: element => element.classList.contains('bpContainer')
      });
      setSmoothScroll(lenis);
      raf = requestAnimationFrame(function frame(time) {
        lenis!.raf(time);
        raf = requestAnimationFrame(frame);
      });
    }

    let last = window.scrollY;
    const onScroll = () => {
      const y = window.scrollY;
      scrolled = y > 24;
      // Light text while the hero video is behind the bar.
      overHero = page.url.pathname === '/' && y < window.innerHeight - 80;
      hidden = y > 320 && y > last && !menuOpen;
      last = y;
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();

    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
      lenis?.destroy();
      setSmoothScroll(undefined);
    };
  });

  // Pages cross-fade with a slight lift where the browser supports view transitions.
  onNavigate(navigation => {
    menuOpen = false;
    if (!document.startViewTransition || prefersReducedMotion() || navigation.from?.url.pathname === navigation.to?.url.pathname) return;
    return new Promise(resolve => {
      document.startViewTransition(async () => {
        resolve();
        await navigation.complete;
      });
    });
  });

  afterNavigate(({ type, to }) => {
    // A newly opened page starts at the top. Lenis keeps its own scroll target, so reset it too,
    // or it glides back to the previous page's position. Back/forward keep the browser's position,
    // and links with a #section still land on that section.
    if (type !== 'popstate' && !to?.url.hash) {
      smoothScroll()?.scrollTo(0, { immediate: true, force: true });
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    hidden = false;
    overHero = page.url.pathname === '/' && window.scrollY < window.innerHeight - 80;
  });

  $effect(() => {
    document.documentElement.classList.toggle('menu-open', menuOpen);
  });
</script>

<Preloader />
<Cursor />

<a class="skip-link" href="#main">Skip to content</a>
<header
  class="site-header"
  class:header-light={overHero && !menuOpen}
  class:header-solid={scrolled && !overHero && !menuOpen}
  class:header-hidden={hidden}
>
  <div class="shell nav-bar">
    <nav class="nav-side" aria-label="Main navigation">
      {#each leftLinks as link (link.href)}
        <a href={link.href} aria-current={isCurrent(link.href) ? 'page' : undefined}>{link.label}</a>
      {/each}
    </nav>
    <a class="wordmark" href={resolve('/')} aria-label="Crown and Curls home">
      <svg class="wordmark-crown" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M3 17.5 4.6 8l4.4 4 3-6.5 3 6.5 4.4-4L21 17.5Z" /><path d="M4 20h16" />
      </svg>
      <span>Crown <i>&amp;</i> Curls</span>
    </a>
    <div class="nav-side nav-end">
      <a class="nav-visit" href={resolve('/visit')} aria-current={isCurrent('/visit') ? 'page' : undefined}>Visit</a>
      <a class="nav-book" href={resolve('/appointments')} {@attach magnetic()}>Book now</a>
      <button class="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="site-menu" onclick={() => (menuOpen = !menuOpen)}>
        <span>{menuOpen ? 'Close' : 'Menu'}</span>
      </button>
    </div>
  </div>
</header>

<div class="site-menu" id="site-menu" class:site-menu-open={menuOpen} inert={!menuOpen} data-lenis-prevent>
  <nav class="shell" aria-label="Menu">
    {#each menuLinks as link, index (link.href)}
      <a href={link.href} style:--i={index} onclick={() => (menuOpen = false)}><small>0{index + 1}</small>{link.label}</a>
    {/each}
    <p>Ugbowo, Benin City · A stylist confirms every time</p>
  </nav>
</div>

<main id="main" class:main-flush={home}>{@render children()}</main>

<Footer />
<SalonChat />
