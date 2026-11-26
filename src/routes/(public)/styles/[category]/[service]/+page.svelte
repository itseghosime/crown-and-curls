<script lang="ts">
  import { resolve } from '$app/paths';
  import { bookLink, styleLink } from '$lib/links';
  import type { PageProps } from './$types';
  import { guides } from '$lib/service-guides';
  import { reveal } from '$lib/reveal';
  import StyleCard from '$lib/StyleCard.svelte';
  import StylePrep from '$lib/StylePrep.svelte';
  import '../../styles.css';

  let { data }: PageProps = $props();
  let guide = $derived(guides[data.category.slug]);
  let appointment = $derived(bookLink(data.category.slug + '/' + data.service.slug));
</script>

<svelte:head>
  <title>{data.service.name} | Crown &amp; Curls</title>
  <meta name="description" content={`${data.service.name} at Crown & Curls in Ugbowo, Benin City. ${data.service.note ?? guide.decide}`} />
</svelte:head>

<section class="svc-hero">
  <div class="shell style-back">
    <a class="text-link" href={styleLink(data.category.slug)}><span aria-hidden="true">←</span> {data.category.name}</a>
  </div>
  <div class="shell svc-hero-inner">
    <figure class="svc-photo" class:is-type={!data.service.image}>
      {#if data.service.image}
        <span class="svc-frame"><img src={data.service.image.src} alt={data.service.image.alt} width="860" height="1075" /></span>
        <figcaption>{data.service.image.caption ?? 'AI-generated style imagery'}</figcaption>
      {:else}
        <span class="svc-frame svc-type" aria-hidden="true">
          <svg viewBox="0 0 24 24"><path d="M3 17.5 4.6 8l4.4 4 3-6.5 3 6.5 4.4-4L21 17.5Z" /><path d="M4 20h16" /></svg>
          <em>{data.service.name}</em>
        </span>
        <figcaption>No photo of this look yet. Share a reference when you book.</figcaption>
      {/if}
    </figure>

    <div class="svc-copy">
      <h1>{data.service.name}</h1>
      <p class="svc-note">{data.service.note ?? guide.decide}</p>
      <dl class="svc-facts">
        <div>
          <dt>Time</dt>
          <dd>{data.service.duration ?? 'Confirmed when you book'}</dd>
        </div>
        <div>
          <dt>Confirmed by</dt>
          <dd>A stylist, after checking the diary</dd>
        </div>
      </dl>
      <div class="svc-actions">
        <a class="button button-solid" href={appointment}>Request this service <span aria-hidden="true">↗</span></a>
        <a class="text-link" href={resolve('/visit')}>Questions? Visit &amp; help <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </div>
</section>

<StylePrep decide={guide.decide} prepare={guide.prepare} bring={guide.bring} />

{#if data.related.length}
  <section class="looks" aria-labelledby="related-title">
    <div class="shell">
      <div class="looks-head">
        <p class="eyebrow">{data.category.name}</p>
        <h2 id="related-title" {@attach reveal}>More <em>looks.</em></h2>
        <a class="text-link" href={styleLink(data.category.slug)}>See all <span aria-hidden="true">↗</span></a>
      </div>
      <div class="style-grid">
        {#each data.related as related, index (related.slug)}
          <StyleCard
            href={styleLink(data.category.slug, related.slug)}
            name={related.name}
            meta={related.duration}
            image={related.image}
            {index}
          />
        {/each}
      </div>
    </div>
  </section>
{/if}
