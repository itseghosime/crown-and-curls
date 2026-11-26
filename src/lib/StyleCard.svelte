<script lang="ts">
  import type { ResolvedPathname } from '$app/types';
  import { reveal } from '$lib/reveal';

  // A look in an arch frame. Services without their own photograph get a typographic arch rather
  // than borrowing another service's photo.
  type Props = { href: ResolvedPathname; name: string; meta?: string; image?: { src: string; alt: string }; index?: number };
  let { href, name, meta, image, index = 0 }: Props = $props();
</script>

<a class="style-card" {href} data-cursor="View" style:--i={index % 4} {@attach reveal}>
  <span class="style-card-frame" class:is-type={!image}>
    {#if image}
      <img src={image.src} alt={image.alt} width="860" height="1075" loading="lazy" />
    {:else}
      <span class="style-card-type" aria-hidden="true">
        <svg viewBox="0 0 24 24"><path d="M3 17.5 4.6 8l4.4 4 3-6.5 3 6.5 4.4-4L21 17.5Z" /><path d="M4 20h16" /></svg>
        <em>{name}</em>
        <small>Bring a reference</small>
      </span>
    {/if}
  </span>
  <span class="style-card-name">{name}<span aria-hidden="true">↗</span></span>
  {#if meta}<span class="style-card-meta">{meta}</span>{/if}
</a>
