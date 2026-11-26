<script lang="ts">
  import { bookLink, lookLink } from '$lib/links';
  import { onMount } from 'svelte';
  import braids from '../../images/knotless-braids.webp';
  import wig from '../../images/editorial-wigs.webp';
  import curls from '../../images/editorial-natural.webp';
  import updo from '../../images/braided-updo.webp';
  import frenchCurls from '../../images/french-curl-braids.webp';
  import glueless from '../../images/glueless-wig-installation.webp';
  import { pinProgress, prefersReducedMotion, scrollToPin, whileVisible } from '$lib/motion';

  // A magazine-cover composition: the look's name runs across the stage, the photo sits in an arch,
  // and where the name crosses the arch it turns white. Scrolling steps through the looks while the
  // section is pinned; the thumbnail rail jumps straight to one.
  const looks = [
    {
      name: 'Knotless braids',
      mood: 'Romantic',
      line: 'Light at the root, long by the end.',
      text: 'Fluid braids that start with your own hair, so the parting stays flat and clean. Choose the size and length that feel like you.',
      notes: [
        ['Time', 'Typically 4–6 hours'],
        ['Bring', 'A reference photo, extensions if asked'],
        ['Ask about', 'Braid size, length, parting']
      ],
      book: 'braids/knotless-braids',
      image: braids,
      alt: 'Side profile with long knotless braids swept over one shoulder',
      tone: '#f6e9e4'
    },
    {
      name: 'French curl braids',
      mood: 'Carefree',
      line: 'Braided at the root, curls at the ends.',
      text: 'Knotless braids that open into soft, bouncy spiral curls from mid-length. Tell us how long you want the braided part and how full the curls should be.',
      notes: [
        ['Time', 'Confirmed when you book'],
        ['Bring', 'A reference for length and curl'],
        ['Ask about', 'Braid size, curl pattern, length']
      ],
      book: 'braids/french-curl-braids',
      image: frenchCurls,
      alt: 'Waist-length knotless braids that open into glossy French curls',
      tone: '#f7e6e6'
    },
    {
      name: 'Lace-front bob',
      mood: 'Polished',
      line: 'A soft wave with a sharp shape.',
      text: 'A shoulder-length bob with a natural hairline and a clean centre part. Bring your own unit or ask what the salon recommends.',
      notes: [
        ['Time', 'Confirmed when you book'],
        ['Bring', 'Your unit, if you have one'],
        ['Ask about', 'Customising, parting, styling']
      ],
      book: 'wigs/lace-front-wig-installation',
      image: wig,
      alt: 'Wavy lace-front bob with a centre part',
      tone: '#ecebf1'
    },
    {
      name: 'Glueless wig',
      mood: 'Effortless',
      line: 'A melted hairline, no glue.',
      text: 'A long, sleek unit installed without adhesive, with a natural-looking lace hairline and a clean part. Tell us which unit you are bringing and how you want it styled.',
      notes: [
        ['Time', 'Confirmed when you book'],
        ['Bring', 'Your unit and any styling reference'],
        ['Ask about', 'Parting, layers, customising']
      ],
      book: 'wigs/glueless-wig-installation',
      image: glueless,
      alt: 'A sleek, long glueless wig with face-framing layers and a natural lace hairline',
      tone: '#f6e8ea'
    },
    {
      name: 'Twist-out',
      mood: 'Playful',
      line: 'Defined coils with room to move.',
      text: 'Your natural hair, twisted and set for definition and volume. Tell us how your hair is styled now and the finish you want.',
      notes: [
        ['Time', 'Confirmed when you book'],
        ['Bring', 'Your current routine and products'],
        ['Ask about', 'Definition, volume, shape']
      ],
      book: 'natural-hair/twist-out',
      image: curls,
      alt: 'A short rounded twist-out with defined coils',
      tone: '#f3efe2'
    },
    {
      name: 'Braided updo',
      mood: 'Sculpted',
      line: 'The parting becomes the detail.',
      text: 'Cornrows swept up into a sculpted bun. Share a reference and where you want the bun to sit.',
      notes: [
        ['Time', 'Confirmed when you book'],
        ['Bring', 'A reference for the bun'],
        ['Ask about', 'Height, parting pattern, finish']
      ],
      book: 'braids/braided-updo',
      image: updo,
      alt: 'Finished cornrows swept into a high braided bun',
      tone: '#f4e5df'
    }
  ];

  let section: HTMLElement;
  let live = $state(false);
  let active = $state(0);
  let look = $derived(looks[active]);

  onMount(() => {
    if (prefersReducedMotion() || window.innerHeight < 560) return;
    live = true;
    return whileVisible(section, () => {
      const index = Math.min(looks.length - 1, Math.floor(pinProgress(section) * looks.length));
      if (index !== active) active = index;
    });
  });

  function go(index: number) {
    const next = (index + looks.length) % looks.length;
    if (!live) {
      active = next;
      return;
    }
    scrollToPin(section, (next + 0.5) / looks.length);
  }
</script>

<section
  class="signature"
  class:signature-live={live}
  id="styles"
  bind:this={section}
  aria-labelledby="signature-title"
  style:--tone={look.tone}
>
  <div class="signature-stage">
    <p class="eyebrow signature-eyebrow" id="signature-title">
      Signature styles <span aria-hidden="true">· 0{active + 1} / 0{looks.length}</span>
    </p>

    {#key look.name}
      <h2 class="signature-word" aria-live="polite"><span>{look.name}</span></h2>
    {/key}

    <div class="signature-arch">
      {#each looks as item, index (item.name)}
        <figure class:is-on={index === active} class:is-past={index < active}>
          <img src={item.image} alt={index === active ? item.alt : ''} width="860" height="1075" loading="lazy" />
        </figure>
      {/each}
    </div>

    {#key look.name}
      <p class="signature-word signature-word-over" aria-hidden="true"><span>{look.name}</span></p>
    {/key}

    <a class="signature-badge" href={bookLink(look.book)} aria-label={'Book ' + look.name}>
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <defs><path id="badge-ring" d="M60,60 m-46,0 a46,46 0 1,1 92,0 a46,46 0 1,1 -92,0" /></defs>
        <text><textPath href="#badge-ring">Book this look · Book this look · </textPath></text>
      </svg>
      <span aria-hidden="true">↗</span>
    </a>

    {#key look.name}
      <div class="signature-meta">
        <p class="signature-mood">{look.mood}</p>
        <p class="signature-line">{look.line}</p>
        <p class="signature-time">{look.notes[0][1]} · <a href={lookLink(look.book)}>Details</a></p>
      </div>
    {/key}

    <div class="signature-rail" role="group" aria-label="Choose a signature style">
      {#each looks as item, index (item.name)}
        <button type="button" aria-pressed={index === active} aria-label={'Show ' + item.name} onclick={() => go(index)}>
          <img src={item.image} alt="" width="860" height="1075" loading="lazy" />
        </button>
      {/each}
    </div>
  </div>
</section>
