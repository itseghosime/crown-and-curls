<script lang="ts">
  import { resolve } from '$app/paths';
  import { styleLink } from '$lib/links';
  import { categories } from '$lib/catalog';
  import { guides } from '$lib/service-guides';
  import { drift, tilt } from '$lib/motion';
  import { reveal } from '$lib/reveal';
  import StyleCard from '$lib/StyleCard.svelte';
  import './styles.css';

  const total = categories.reduce((sum, category) => sum + category.services.length, 0);
  let query = $state('');

  function normalize(value: string) {
    return value
      .toLowerCase()
      .replace(/[’']/g, '')
      .replace(/[^a-z0-9]+/g, ' ')
      .trim();
  }

  let words = $derived(normalize(query).split(' ').filter(Boolean));
  let results = $derived(
    categories.flatMap(category =>
      category.services
        .filter(service => words.every(word => normalize(category.name + ' ' + service.name).includes(word)))
        .map(service => ({ ...service, category }))
    )
  );
</script>

<svelte:head>
  <title>Styles &amp; services | Crown &amp; Curls</title>
  <meta
    name="description"
    content="Braids, wigs, natural hair, twists, locs and more at Crown & Curls in Ugbowo, Benin City. Find your look, then request a time."
  />
</svelte:head>

<section class="styles-hero">
  <div class="shell">
    <p class="eyebrow">Styles &amp; services · {categories.length} families · {total} services</p>
    <h1>Find your <em>crown.</em></h1>
    <label class="styles-search">
      <span class="visually-hidden">Search services</span>
      <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="6.5" /><path d="m16 16 4.5 4.5" /></svg>
      <input type="search" bind:value={query} placeholder="Search: glueless wig, loc retwist, silk press…" autocomplete="off" />
      {#if query}<button type="button" onclick={() => (query = '')}>Clear</button>{/if}
    </label>
    {#if !words.length}
      <nav class="styles-chips" aria-label="Jump to a category">
        {#each categories as category (category.slug)}<a href={'#' + category.slug}>{category.name}</a>{/each}
      </nav>
    {/if}
  </div>
</section>

{#if words.length}
  <section class="shell styles-results" aria-live="polite">
    <p class="eyebrow">{results.length} {results.length === 1 ? 'service' : 'services'} found</p>
    {#if results.length}
      <div class="style-grid">
        {#each results as service, index (service.category.slug + '/' + service.slug)}
          <StyleCard
            href={styleLink(service.category.slug, service.slug)}
            name={service.name}
            meta={service.category.name}
            image={service.image}
            {index}
          />
        {/each}
      </div>
    {:else}
      <p class="styles-empty">
        Nothing matches “{query}”. Try a shorter word, or <a href={resolve('/appointments')}>describe the look in your request</a>.
      </p>
    {/if}
  </section>
{:else}
  <div class="families">
    {#each categories as category, index (category.slug)}
      {@const guide = guides[category.slug]}
      {@const [lead, rest] = category.name.split(' & ')}
      <article class="family" class:family-flip={index % 2 === 1} id={category.slug} aria-labelledby={category.slug + '-title'}>
        <a class="family-photo" href={styleLink(category.slug)} tabindex="-1" aria-hidden="true" data-cursor="Open">
          {#if category.image}
            <span class="family-frame" {@attach drift(8)} {@attach tilt(4)}>
              <img src={category.image.src} alt="" width="860" height="1075" loading="lazy" />
            </span>
          {/if}
          <span class="family-number">{String(index + 1).padStart(2, '0')}</span>
        </a>
        <div class="family-copy">
          <p class="eyebrow">{category.services.length} services</p>
          <h2 id={category.slug + '-title'} {@attach reveal}>
            <a href={styleLink(category.slug)}>
              {lead}
              {#if rest}<em>&amp; {rest}</em>{/if}
            </a>
          </h2>
          <p>{guide.intro}</p>
          <ul class="family-services">
            {#each category.services.slice(0, 6) as service (service.slug)}
              <li><a href={styleLink(category.slug, service.slug)}>{service.name}</a></li>
            {/each}
          </ul>
          <a class="button button-outline" href={styleLink(category.slug)}>
            All {category.name.toLowerCase()} <span aria-hidden="true">↗</span>
          </a>
        </div>
      </article>
    {/each}
  </div>
{/if}
