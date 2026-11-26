<script lang="ts">
  import { lookLink, bookLink } from '$lib/links';
  import { onMount } from 'svelte';
  import before from '../../images/before-after/braids-before.webp';
  import after from '../../images/before-after/braids-after.webp';
  import wigBefore from '../../images/before-after/wig-before.webp';
  import wigAfter from '../../images/before-after/wig-after.webp';
  import silkBefore from '../../images/before-after/silk-press-before.webp';
  import silkAfter from '../../images/before-after/silk-press-after.webp';
  import locsBefore from '../../images/before-after/locs-before.webp';
  import locsAfter from '../../images/before-after/locs-after.webp';
  import { categories } from '$lib/catalog';
  import { easeInOut, pinProgress, prefersReducedMotion, range, scrollToPin, whileVisible } from '$lib/motion';

  // Four transformations told by scrolling: while the section is pinned, each pair starts on the
  // "before" photo and the divider sweeps across to reveal the "after", then the next pair fades in.
  // The chips show progress and jump to a pair; dragging the divider still works for anyone who stops.
  // Reduced motion (and very short screens) get the unpinned version with chips and dragging only.
  const pairs = [
    {
      label: 'Braids',
      book: 'braids/knotless-braids',
      before: { src: before, alt: 'Before: the client’s natural, shoulder-length hair as the stylist starts the parting' },
      after: { src: after, alt: 'After: the same client with finished waist-length knotless braids' }
    },
    {
      label: 'Glueless wig',
      book: 'wigs/glueless-wig-installation',
      before: { src: wigBefore, alt: 'Before: the client’s flat cornrows beneath a sheer brown wig cap' },
      after: { src: wigAfter, alt: 'After: the same client with a centre-parted glueless wig and soft waves' }
    },
    {
      label: 'Silk press',
      book: 'wash-and-styling/silk-press',
      before: { src: silkBefore, alt: 'Before: the client’s shrunken natural coils' },
      after: { src: silkAfter, alt: 'After: the same client with a straight shoulder-length silk press' }
    },
    {
      label: 'Loc retwist',
      book: 'locs/loc-retwist',
      before: { src: locsBefore, alt: 'Before: the client’s shoulder-length locs worn down with grown-out roots' },
      after: { src: locsAfter, alt: 'After: the same client with freshly retwisted locs styled half-up' }
    }
  ] as const;

  const looks = new Map(
    categories.flatMap(category => category.services.map(service => [`${category.slug}/${service.slug}`, service] as const))
  );

  let section: HTMLElement;
  let live = $state(false);
  let selected = $state(0);
  let pair = $derived(pairs[selected]);
  let look = $derived(looks.get(pair.book));
  let split = $state(50);
  let fills = $state(pairs.map(() => 0));

  // A drag overrides the scroll position until the visitor scrolls on again.
  let manualAt = -1;
  let progress = 0;

  onMount(() => {
    if (prefersReducedMotion() || window.innerHeight < 560) return;
    live = true;
    return whileVisible(section, () => {
      progress = pinProgress(section);
      const position = progress * pairs.length;
      const index = Math.min(pairs.length - 1, Math.floor(position));
      const local = position - index;
      // Hold on "before", sweep, then hold on "after" before the next pair.
      const sweep = easeInOut(range(local, 0.14, 0.76));
      if (index !== selected) {
        selected = index;
        manualAt = -1;
      }
      for (let i = 0; i < pairs.length; i++) {
        const fill = i < index ? 1 : i > index ? 0 : sweep;
        if (fills[i] !== fill) fills[i] = fill;
      }
      if (manualAt >= 0 && Math.abs(progress - manualAt) < 0.02) return;
      manualAt = -1;
      split = 100 - sweep * 100;
    });
  });

  function go(index: number) {
    if (!live) {
      selected = index;
      split = 50;
      return;
    }
    // Land mid-sweep so both halves are on screen.
    scrollToPin(section, (index + 0.45) / pairs.length);
  }
</script>

<section class="transform" class:transform-live={live} bind:this={section} aria-labelledby="transform-title">
  <div class="transform-stage-wrap">
    <div class="shell transform-inner">
      <div class="transform-copy">
        <p class="eyebrow">Before &amp; after <span aria-hidden="true">· 0{selected + 1} / 0{pairs.length}</span></p>
        <h2 id="transform-title">Same chair. <em>New crown.</em></h2>
        <p class="transform-lede">
          {live
            ? 'Keep scrolling to watch each look take shape, or drag the divider.'
            : 'Choose a look and drag the divider to compare the hair before and after styling.'}
        </p>
        <div class="transform-looks" role="group" aria-label="Choose a before-and-after look">
          {#each pairs as item, index (item.book)}
            <button
              type="button"
              aria-pressed={selected === index}
              class:is-done={live && fills[index] === 1}
              style:--fill={fills[index]}
              onclick={() => go(index)}
            >
              {item.label}
            </button>
          {/each}
        </div>
        <dl class="transform-meta" aria-live="polite">
          <div>
            <dt>Look</dt>
            <dd>{look?.name ?? pair.label}</dd>
          </div>
          <div>
            <dt>Time</dt>
            <dd>{look?.duration ?? 'Confirmed when you book'}</dd>
          </div>
        </dl>
        <div class="transform-actions">
          <a class="button button-solid" href={bookLink(pair.book)}>Book this look <span aria-hidden="true">↗</span></a>
          <a class="text-link" href={lookLink(pair.book)}>Details <span aria-hidden="true">↗</span></a>
        </div>
      </div>

      <figure class="transform-stage" style:--split={`${split}%`}>
        <div
          class="transform-frame"
          class:show-before={split > 6}
          class:show-after={split < 94}
          class:at-edge={split < 1.5 || split > 98.5}
        >
          {#each pairs as item, index (item.book)}
            <!-- Each pair keeps its own divider: finished looks stay on "after", upcoming ones on "before",
                 so the pair fading out never jumps back while the next one fades in. -->
            <div
              class="transform-pair"
              class:is-on={index === selected}
              aria-hidden={index !== selected}
              style:--split={index < selected ? '0%' : index > selected ? '100%' : `${split}%`}
            >
              <img class="transform-after" src={item.after.src} alt={item.after.alt} width="860" height="860" />
              <img class="transform-before" src={item.before.src} alt={item.before.alt} width="860" height="860" />
            </div>
          {/each}
          <span class="transform-tag transform-tag-before" aria-hidden="true">Before</span>
          <span class="transform-tag transform-tag-after" aria-hidden="true">After</span>
          <span class="transform-handle" aria-hidden="true"><i>‹</i><i>›</i></span>
          <input
            type="range"
            min="0"
            max="100"
            step="0.5"
            bind:value={split}
            oninput={() => (manualAt = progress)}
            aria-label="Before and after comparison. Higher values show more of the before photo."
          />
        </div>
        <figcaption>Same model in both photos · AI-generated imagery</figcaption>
      </figure>
    </div>
  </div>
</section>
