<script lang="ts">
  import { bookLink, lookLink, styleLink } from '$lib/links';
  import type { ResolvedPathname } from '$app/types';
  import { resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import { categories } from '$lib/catalog';
  import { prefersReducedMotion } from '$lib/motion';
  import knotlessMood from '../../../../images/knotless-braids.webp';
  import updoMood from '../../../../images/braided-updo.webp';
  import updoFront from '../../../../images/updo-front.webp';
  import updoSide from '../../../../images/updo-side.webp';
  import updoBack from '../../../../images/updo-back.webp';
  import updoDetail from '../../../../images/updo-detail.webp';
  import parting from '../../../../images/film/film-01-parting-1280.webp';
  import sections from '../../../../images/film/film-02-sections-1280.webp';
  import hands from '../../../../images/film/film-03-hands-1280.webp';
  import mirror from '../../../../images/film/film-04-mirror-1280.webp';
  import crown from '../../../../images/film/film-05-crown-1280.webp';
  import '../pages.css';

  type Shot = {
    src: string;
    alt: string;
    title: string;
    group: string;
    shelf: string;
    href: ResolvedPathname;
    book?: string;
    w: number;
    h: number;
    film?: boolean;
  };

  // Filters group the ten catalogue families into a few shelves so each one holds several photos.
  const shelfFor = (slug: string, service: string) =>
    service === 'braided-updo' || slug === 'bridal-and-occasion'
      ? 'Updos & bridal'
      : slug === 'braids' || slug === 'children'
        ? 'Braids'
        : slug === 'wigs' || slug === 'weaves-and-extensions'
          ? 'Wigs & weaves'
          : slug === 'wash-and-styling' || slug === 'cuts-colour-and-relaxers'
            ? 'Sets & colour'
            : 'Natural & locs';

  // Every photograph stays tied to the service it shows. Catalogue images come first, then the
  // extra braided-updo angles, then the film frames of one appointment.
  const shots: Shot[] = [];
  const add = (shot: Shot) => {
    if (shots.some(existing => existing.src === shot.src)) return;
    shots.push(shot);
  };
  for (const category of categories) {
    for (const service of category.services) {
      if (!service.image) continue;
      add({
        src: service.image.src,
        alt: service.image.alt,
        title: service.name,
        group: category.name,
        shelf: shelfFor(category.slug, service.slug),
        href: styleLink(category.slug, service.slug),
        book: `${category.slug}/${service.slug}`,
        w: 860,
        h: 1075
      });
    }
  }
  const updo = { group: 'Braids & cornrows', shelf: 'Updos & bridal', href: lookLink('braids/braided-updo'), book: 'braids/braided-updo' };
  add({
    ...updo,
    src: updoMood,
    alt: 'Three-quarter back view of cornrows swept into a high braided bun',
    title: 'Braided updo',
    w: 860,
    h: 1075
  });
  add({
    ...updo,
    src: updoFront,
    alt: 'Front view of a high braided bun with cornrows rising from the hairline',
    title: 'Braided updo, front',
    w: 591,
    h: 741
  });
  add({ ...updo, src: updoSide, alt: 'Profile of a high braided bun showing its height', title: 'Braided updo, profile', w: 591, h: 741 });
  add({
    ...updo,
    src: updoBack,
    alt: 'Rear view of cornrows climbing from the nape into a braided bun',
    title: 'Braided updo, back',
    w: 591,
    h: 741
  });
  add({
    ...updo,
    src: updoDetail,
    alt: 'Close detail of cornrow partings leading into the bun',
    title: 'Braided updo, detail',
    w: 720,
    h: 640
  });
  add({
    src: knotlessMood,
    alt: 'Side profile with long knotless braids swept over one shoulder',
    title: 'Knotless braids',
    group: 'Braids & cornrows',
    shelf: 'Braids',
    href: lookLink('braids/knotless-braids'),
    book: 'braids/knotless-braids',
    w: 860,
    h: 1075
  });
  const film = { group: 'In the chair', shelf: 'In the chair', href: resolve('/#ritual'), w: 1280, h: 720, film: true };
  add({ ...film, src: parting, alt: 'A stylist draws a centre parting through a client’s natural hair', title: 'The consultation' });
  add({ ...film, src: sections, alt: 'The stylist lifts a square section while the first braids hang finished', title: 'The sections' });
  add({ ...film, src: hands, alt: 'Close-up of the stylist’s fingers plaiting a knotless braid', title: 'The braiding' });
  add({ ...film, src: mirror, alt: 'The client smiles at her finished braids in an oval brass mirror', title: 'The mirror' });
  add({ ...film, src: crown, alt: 'The client stands by the window with finished waist-length knotless braids', title: 'The crown' });

  const shelfOrder = ['Braids', 'Updos & bridal', 'Wigs & weaves', 'Natural & locs', 'Sets & colour', 'In the chair'];
  const groups = ['All', ...shelfOrder.filter(shelf => shots.some(shot => shot.shelf === shelf))];
  let filter = $state('All');
  let visible = $derived(filter === 'All' ? shots : shots.filter(shot => shot.shelf === filter));

  // Lightbox
  let dialog: HTMLDialogElement;
  let current = $state(0);
  let open = $derived(visible[current]);
  let opener: HTMLElement | null = null;

  function show(index: number, event: MouseEvent) {
    opener = event.currentTarget as HTMLElement;
    current = index;
    dialog.showModal();
  }
  const step = (by: number) => (current = (current + by + visible.length) % visible.length);
  function close() {
    dialog.close();
  }

  onMount(() => {
    const onClose = () => opener?.focus();
    dialog.addEventListener('close', onClose);
    // Swipe between photos on touch screens.
    let startX = 0;
    const down = (event: PointerEvent) => (startX = event.clientX);
    const up = (event: PointerEvent) => {
      const dx = event.clientX - startX;
      if (Math.abs(dx) > 50 && event.pointerType !== 'mouse') step(dx < 0 ? 1 : -1);
    };
    dialog.addEventListener('pointerdown', down);
    dialog.addEventListener('pointerup', up);
    return () => {
      dialog.removeEventListener('close', onClose);
      dialog.removeEventListener('pointerdown', down);
      dialog.removeEventListener('pointerup', up);
    };
  });

  function keys(event: KeyboardEvent) {
    if (!dialog?.open) return;
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  }

  async function choose(group: string) {
    if (group === filter) return;
    const swap = () => (filter = group);
    if (document.startViewTransition && !prefersReducedMotion())
      document.startViewTransition(async () => {
        swap();
        await tick();
      });
    else swap();
  }
</script>

<svelte:window onkeydown={keys} />

<svelte:head>
  <title>Gallery | Crown &amp; Curls</title>
  <meta
    name="description"
    content="Finished braids, wigs, natural hair, twists, locs and bridal looks from Crown & Curls in Ugbowo, Benin City."
  />
</svelte:head>

<section class="gal-hero">
  <div class="shell">
    <p class="eyebrow">The gallery · {shots.length} photographs</p>
    <h1>Every <em>finish.</em></h1>
    <div class="gal-filters" role="group" aria-label="Filter the gallery">
      {#each groups as group (group)}
        <button type="button" aria-pressed={filter === group} onclick={() => choose(group)}>
          {group}{#if group !== 'All'}<small>{shots.filter(shot => shot.shelf === group).length}</small>{/if}
        </button>
      {/each}
    </div>
  </div>
</section>

<section class="shell gal-wall" aria-label={filter === 'All' ? 'All photographs' : filter}>
  {#each visible as shot, index (shot.src)}
    <button
      type="button"
      class="gal-item"
      class:gal-film={shot.film}
      style:--i={index % 8}
      style:view-transition-name={`shot-${shots.indexOf(shot)}`}
      onclick={event => show(index, event)}
      data-cursor="View"
      aria-label={'Open ' + shot.title}
    >
      <img src={shot.src} alt={shot.alt} width={shot.w} height={shot.h} loading={index < 8 ? 'eager' : 'lazy'} />
      <span class="gal-caption"><strong>{shot.title}</strong><small>{shot.group}</small></span>
    </button>
  {/each}
</section>

<section class="gal-end shell">
  <h2>Seen your <em>look?</em></h2>
  <a class="button button-solid" href={resolve('/appointments')}>Request a booking <span aria-hidden="true">↗</span></a>
</section>

<dialog class="gal-box" bind:this={dialog} aria-label="Photograph viewer" onclick={event => event.target === dialog && close()}>
  {#if open}
    <figure>
      {#key open.src}<img src={open.src} alt={open.alt} width={open.w} height={open.h} />{/key}
      <figcaption>
        <span class="gal-count">{String(current + 1).padStart(2, '0')} / {String(visible.length).padStart(2, '0')}</span>
        <strong>{open.title}</strong>
        <small>{open.group}</small>
        <span class="gal-box-actions">
          {#if open.book}<a class="button button-solid" href={bookLink(open.book)}>Book this look <span aria-hidden="true">↗</span></a>{/if}
          <a class="text-link" href={open.href}>{open.film ? 'See the ritual' : 'Details'} <span aria-hidden="true">↗</span></a>
        </span>
      </figcaption>
    </figure>
  {/if}
  <button type="button" class="gal-nav gal-prev" onclick={() => step(-1)} aria-label="Previous photograph">←</button>
  <button type="button" class="gal-nav gal-next" onclick={() => step(1)} aria-label="Next photograph">→</button>
  <button type="button" class="gal-close" onclick={close} aria-label="Close viewer" autofocus>Close</button>
</dialog>
