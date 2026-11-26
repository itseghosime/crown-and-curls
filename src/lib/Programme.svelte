<script lang="ts">
  import { resolve } from '$app/paths';
  import { styleLink } from '$lib/links';
  import { onMount } from 'svelte';
  import { categories } from '$lib/catalog';
  import { lerp, prefersReducedMotion } from '$lib/motion';

  // The service list reads like a printed programme. On fine pointers, a category's
  // photograph floats beside the cursor while its row is hovered.
  let list: HTMLElement;
  let preview = $state<HTMLElement>();
  let hovered = $state(-1);
  let enabled = $state(false);

  onMount(() => {
    if (prefersReducedMotion() || !window.matchMedia('(pointer: fine)').matches) return;
    enabled = true;
    let x = 0,
      y = 0,
      px = 0,
      py = 0,
      raf = 0;
    const frame = () => {
      px = lerp(px, x, 0.16);
      py = lerp(py, y, 0.16);
      const angle = Math.max(-6, Math.min(6, (x - px) * 0.04));
      if (preview) preview.style.transform = `translate3d(${px}px, ${py}px, 0) translate(-50%, -50%) rotate(${angle}deg)`;
      raf = requestAnimationFrame(frame);
    };
    const move = (event: PointerEvent) => {
      const insetX = (preview?.offsetWidth ?? 0) / 2 + 24;
      const insetY = (preview?.offsetHeight ?? 0) / 2 + 24;
      x = Math.max(insetX, Math.min(window.innerWidth - insetX, event.clientX));
      y = Math.max(insetY, Math.min(window.innerHeight - insetY, event.clientY));
      if (!raf) {
        px = x;
        py = y;
        raf = requestAnimationFrame(frame);
      }
    };
    list.addEventListener('pointermove', move);
    return () => {
      list.removeEventListener('pointermove', move);
      cancelAnimationFrame(raf);
    };
  });
</script>

<section class="programme" id="services" aria-labelledby="programme-title">
  <div class="shell programme-inner">
    <div class="programme-head">
      <h2 id="programme-title">Our <em>services.</em></h2>
      <a class="text-link" href={resolve('/styles')}>Search all services <span aria-hidden="true">↗</span></a>
    </div>
    <ol class="programme-list" bind:this={list} onpointerleave={() => (hovered = -1)}>
      {#each categories as category, index (category.slug)}
        <li>
          <a href={styleLink(category.slug)} onpointerenter={() => (hovered = index)} onfocus={() => (hovered = index)}>
            <small>{String(index + 1).padStart(2, '0')}</small>
            <span>{category.name}</span>
            <small class="programme-count">{category.services.length} services</small>
            <b aria-hidden="true">↗</b>
          </a>
        </li>
      {/each}
    </ol>
  </div>

  {#if enabled}
    <div class="programme-preview" class:is-on={hovered >= 0 && !!categories[hovered]?.image} bind:this={preview} aria-hidden="true">
      {#each categories as category, index (category.slug)}
        {#if category.image}<img
            class:is-on={index === hovered}
            src={category.image.src}
            alt=""
            width="860"
            height="1075"
            loading="lazy"
          />{/if}
      {/each}
    </div>
  {/if}
</section>
