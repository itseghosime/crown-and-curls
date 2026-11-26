<script lang="ts">
  import { resolve } from '$app/paths';
  import { onMount } from 'svelte';
  import parting from '../../images/film/film-01-parting-1280.webp';
  import sections from '../../images/film/film-02-sections-1280.webp';
  import hands from '../../images/film/film-03-hands-1280.webp';
  import mirror from '../../images/film/film-04-mirror-1280.webp';
  import crown from '../../images/film/film-05-crown-1280.webp';
  import { lerp, magnetic, pinProgress, prefersReducedMotion, whileVisible } from '$lib/motion';

  // "The ritual": one appointment told in five frames. While pinned, scrolling down moves the
  // frames sideways; reduced motion gets a native horizontal scroller instead. `focus` keeps the
  // people in view when phones crop the 16:9 frames to portrait.
  const moments = [
    {
      title: 'The consultation',
      line: 'We map the parting, size and length with you.',
      image: parting,
      focus: '50% 50%',
      alt: 'A stylist draws a centre parting through a client’s natural hair in a blush salon'
    },
    {
      title: 'The sections',
      line: 'Clean lines, close to the scalp.',
      image: sections,
      focus: '32% 50%',
      alt: 'The stylist lifts a square section while the first braids hang finished at the back'
    },
    {
      title: 'The braiding',
      line: 'By hand, strand by strand. Braids typically take four to six hours.',
      image: hands,
      focus: '42% 50%',
      alt: 'Close-up of the stylist’s fingers plaiting a knotless braid beside the client’s cheek'
    },
    {
      title: 'The mirror',
      line: 'Together you check the finish before you leave the chair.',
      image: mirror,
      focus: '43% 50%',
      alt: 'The client smiles at her finished braids in an oval brass mirror'
    },
    {
      title: 'The crown',
      line: 'You leave looking like yourself, only more.',
      image: crown,
      focus: '80% 50%',
      alt: 'The client stands by the window wearing her finished waist-length knotless braids'
    }
  ];

  let section: HTMLElement;
  let track: HTMLElement;
  let live = $state(false);
  let progress = $state(0);

  onMount(() => {
    if (prefersReducedMotion()) return;
    live = true;
    let eased = 0;
    // Measure once (and on resize) instead of every frame: reading layout right after moving the
    // track forced the browser to recalculate it on each frame, which stuttered on phones.
    let distance = 0;
    let frames: { img: HTMLElement; center: number }[] = [];
    const measure = () => {
      distance = track.scrollWidth - window.innerWidth;
      frames = Array.from(track.querySelectorAll<HTMLElement>('.ritual-photo')).map(photo => ({
        img: photo.querySelector('img')!,
        center: photo.offsetLeft + (photo.offsetParent as HTMLElement).offsetLeft + photo.offsetWidth / 2
      }));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    const stop = whileVisible(section, () => {
      const target = pinProgress(section);
      eased = lerp(eased, target, 0.14);
      if (Math.abs(target - eased) < 0.0004) eased = target;
      progress = eased;
      const shift = eased * distance;
      track.style.transform = `translate3d(${-shift}px, 0, 0)`;
      // Each frame's photo drifts slightly against the track for depth.
      for (const frame of frames) {
        const offset = (frame.center - shift - window.innerWidth / 2) / window.innerWidth;
        frame.img.style.transform = `translate3d(${(offset * -6).toFixed(2)}%, 0, 0) scale(1.12)`;
      }
      return eased !== target;
    });
    return () => {
      observer.disconnect();
      stop();
    };
  });
</script>

<section class="ritual" class:ritual-live={live} id="ritual" bind:this={section} aria-labelledby="ritual-title">
  <div class="ritual-stage">
    <div class="ritual-track" bind:this={track}>
      <div class="ritual-intro">
        <p class="eyebrow">The ritual</p>
        <h2 id="ritual-title">One chair. <em>One crown.</em></h2>
        <p>An appointment at Crown &amp; Curls, in five moments.</p>
        {#if live}<p class="ritual-hint" aria-hidden="true">Scroll <span>→</span></p>{/if}
      </div>

      {#each moments as moment, index (moment.title)}
        <figure class="ritual-card">
          <div class="ritual-photo">
            <img src={moment.image} alt={moment.alt} style:--focus={moment.focus} width="1280" height="720" loading="lazy" />
          </div>
          <figcaption>
            <span class="ritual-number">0{index + 1}</span>
            <span class="ritual-title">{moment.title}</span>
            <span class="ritual-line">{moment.line}</span>
          </figcaption>
        </figure>
      {/each}

      <div class="ritual-end">
        <h3>Ready <em>when you are.</em></h3>
        <p>Choose a look, send a request, and a stylist confirms your time after checking the diary.</p>
        <a class="button button-solid" href={resolve('/appointments')} {@attach magnetic()}>
          Request a booking <span aria-hidden="true">↗</span>
        </a>
      </div>
    </div>
    <div class="ritual-progress" aria-hidden="true"><i style:transform={`scaleX(${progress})`}></i></div>
  </div>
</section>
