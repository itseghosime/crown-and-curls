<script lang="ts">
  import { resolve } from '$app/paths';
  import { styleLink } from '$lib/links';
  import type { PageProps } from './$types';
  import { guides } from '$lib/service-guides';
  import { drift } from '$lib/motion';
  import { reveal } from '$lib/reveal';
  import StyleCard from '$lib/StyleCard.svelte';
  import StylePrep from '$lib/StylePrep.svelte';
  import '../styles.css';

  let { data }: PageProps = $props();
  let guide = $derived(guides[data.category.slug]);
  let title = $derived(data.category.name.split(' & '));
  let number = (value: number) => String(value).padStart(2, '0');
</script>

<svelte:head>
  <title>{data.category.name} | Crown &amp; Curls</title>
  <meta name="description" content={guide.intro} />
</svelte:head>

<section class="cat-hero">
  <div class="shell style-back"><a class="text-link" href={resolve('/styles')}><span aria-hidden="true">←</span> All styles</a></div>
  <div class="shell cat-hero-inner">
    <div class="cat-hero-copy">
      <p class="eyebrow">Category {number(data.index + 1)} / {number(data.total)} · {data.category.services.length} services</p>
      <h1>
        {title[0]}
        {#if title[1]}<em>&amp; {title[1]}</em>{/if}
      </h1>
      <p>{guide.intro}</p>
      <div class="cat-hero-actions">
        <a class="button button-solid" href={resolve('/appointments')}>Request a booking <span aria-hidden="true">↗</span></a>
        <a class="text-link" href="#looks">See the looks <span aria-hidden="true">↓</span></a>
      </div>
    </div>
    {#if data.category.image}
      <figure class="cat-hero-photo" {@attach drift(6)}>
        <img src={data.category.image.src} alt={data.category.image.alt} width="860" height="1075" />
      </figure>
    {/if}
  </div>
</section>

<section class="looks" id="looks" aria-labelledby="looks-title">
  <div class="shell">
    <div class="looks-head">
      <p class="eyebrow">The looks</p>
      <h2 id="looks-title" {@attach reveal}>Choose a <em>finish.</em></h2>
    </div>
    <div class="style-grid">
      {#each data.category.services as service, index (service.slug)}
        <StyleCard
          href={styleLink(data.category.slug, service.slug)}
          name={service.name}
          meta={service.duration}
          image={service.image}
          {index}
        />
      {/each}
    </div>
  </div>
</section>

<StylePrep decide={guide.decide} prepare={guide.prepare} bring={guide.bring} />

<nav class="next-family" aria-label="Next category">
  <a class="shell next-family-link" href={styleLink(data.next.slug)}>
    <span class="eyebrow">Next category</span>
    <span class="next-family-name">{data.next.name} <span aria-hidden="true">→</span></span>
    {#if data.next.image}<img src={data.next.image.src} alt="" width="860" height="1075" loading="lazy" />{/if}
  </a>
</nav>
