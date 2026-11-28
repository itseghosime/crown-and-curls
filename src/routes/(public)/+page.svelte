<script lang="ts">
  import { lookLink, styleLink } from '$lib/links';
  import { resolve } from '$app/paths';
  import salon from '../../../images/editorial-campaign.webp';
  import wigStyling from '../../../images/wig-styling.webp';
  import boho from '../../../images/boho-braids.webp';
  import silk from '../../../images/silk-press.webp';
  import passion from '../../../images/passion-twists.webp';
  import bridal from '../../../images/bridal-and-occasion.webp';
  import waves from '../../../images/curls-and-waves.webp';
  import closure from '../../../images/closure-wig-installation.webp';
  import locs from '../../../images/locs.webp';
  import { reveal } from '$lib/reveal';
  import { scrollLight } from '$lib/motion';
  import Hero from '$lib/Hero.svelte';
  import Signature from '$lib/Signature.svelte';
  import Programme from '$lib/Programme.svelte';
  import Ritual from '$lib/Ritual.svelte';
  import BeforeAfter from '$lib/BeforeAfter.svelte';
  import './editorial.css';

  const description =
    'Braids, wigs, natural hair and more at Crown & Curls in Ugbowo, Benin City. Choose your look, send a request and a stylist confirms your time.';
  // Only facts the site already states: name, area and services. No street address, hours or prices yet.
  const schema = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: 'Crown & Curls',
    description,
    image: 'https://crown-and-curls.vercel.app/og-crown-and-curls.jpg',
    address: { '@type': 'PostalAddress', addressLocality: 'Ugbowo, Benin City', addressRegion: 'Edo', addressCountry: 'NG' },
    areaServed: 'Benin City'
  });
  // Escaped so the JSON can never close its own <script> tag.
  const jsonLd = `<script type="application/ld+json">${schema.replace(/</g, '\\u003c')}</` + `script>`;

  const statement = 'We don’t rush a crown. We build it, one parting at a time.';
  const words = statement.split(' ');

  const gallery = [
    {
      src: wigStyling,
      alt: 'A wig styled into soft, glossy Hollywood waves',
      caption: 'Wig styling',
      href: lookLink('wigs/wig-styling'),
      focus: '50% 28%'
    },
    {
      src: boho,
      alt: 'Boho knotless braids with loose curly strands',
      caption: 'Boho braids',
      href: lookLink('braids/boho-braids'),
      focus: '50% 28%'
    },
    {
      src: silk,
      alt: 'Natural hair silk-pressed straight with soft movement',
      caption: 'Silk press',
      href: lookLink('wash-and-styling/silk-press'),
      focus: '50% 28%'
    },
    {
      src: passion,
      alt: 'Mid-back passion twists with a soft curly texture',
      caption: 'Passion twists',
      href: lookLink('twists-and-crochet/passion-twists'),
      focus: '50% 28%'
    },
    {
      src: bridal,
      alt: 'A sleek low bridal bun finished with a pearl pin',
      caption: 'Bridal',
      href: styleLink('bridal-and-occasion'),
      focus: '50% 28%'
    },
    {
      src: waves,
      alt: 'Shoulder-length hair set in big, bouncy curls',
      caption: 'Curls & waves',
      href: lookLink('wash-and-styling/curls-and-waves'),
      focus: '50% 28%'
    },
    {
      src: closure,
      alt: 'A body-wave closure wig with a natural middle part',
      caption: 'Closure wig',
      href: lookLink('wigs/closure-wig-installation'),
      focus: '50% 28%'
    },
    { src: locs, alt: 'Neat shoulder-length locs styled half-up', caption: 'Locs', href: styleLink('locs'), focus: '50% 28%' }
  ];
</script>

<svelte:head>
  <title>Crown &amp; Curls | Hair salon in Ugbowo, Benin City</title>
  <meta name="description" content={description} />
  <meta property="og:title" content="Crown & Curls | Hair salon in Ugbowo, Benin City" />
  <meta property="og:description" content={description} />
  <!-- eslint-disable-next-line svelte/no-at-html-tags -- built from constants above and escaped; the SvelteKit way to add JSON-LD -->
  {@html jsonLd}
</svelte:head>

<Hero />

<section class="statement" aria-labelledby="statement-title">
  <div class="shell">
    <p class="eyebrow">Crown &amp; Curls · Ugbowo, Benin City</p>
    <h2 id="statement-title" class="statement-text" {@attach scrollLight}>
      <!-- The space lives in the expression: Svelte 5 trims whitespace at the edges of an element. -->
      {#each words as word, index (index)}<span class="word">{`${word} `}</span>{/each}
    </h2>
    <dl class="statement-facts">
      <div>
        <dt>10</dt>
        <dd>service families</dd>
      </div>
      <div>
        <dt>4–6<small>h</small></dt>
        <dd>typical braids</dd>
      </div>
      <div>
        <dt>1:1</dt>
        <dd>stylist-confirmed</dd>
      </div>
    </dl>
  </div>
</section>

<Signature />

<Ritual />

<Programme />

<BeforeAfter />

<section class="gallery" id="gallery" aria-labelledby="gallery-title">
  <div class="shell">
    <div class="gallery-head">
      <p class="eyebrow">The gallery</p>
      <h2 id="gallery-title" {@attach reveal}>Every <em>finish.</em></h2>
      <a class="text-link" href={resolve('/gallery')}>See the full gallery <span aria-hidden="true">↗</span></a>
    </div>
    <div class="gallery-grid">
      {#each gallery as item, index (item.caption)}
        <a class="gallery-pill" href={item.href} data-cursor="View" style:--i={index} {@attach reveal}>
          <img src={item.src} alt={item.alt} width="860" height="1075" style:object-position={item.focus} loading="lazy" />
          <span>{item.caption}</span>
        </a>
      {/each}
    </div>
  </div>
</section>

<section class="visit-story" aria-labelledby="visit-story-title">
  <div class="shell visit-story-inner">
    <figure {@attach reveal}>
      <img
        src={salon}
        alt="A client with long braids and an ivory off-shoulder top stands beside a brass salon mirror"
        width="1536"
        height="1024"
        loading="lazy"
      />
    </figure>
    <div class="visit-story-copy">
      <h2 id="visit-story-title" {@attach reveal}>Ugbowo, <em>Benin City.</em></h2>
      <p>A stylist confirms every time after checking the diary.</p>
      <div class="visit-story-actions">
        <a class="button button-solid" href={resolve('/appointments')}>Request a booking <span aria-hidden="true">↗</span></a>
        <a class="text-link" href={resolve('/visit')}>Visit &amp; help <span aria-hidden="true">↗</span></a>
      </div>
    </div>
  </div>
</section>
