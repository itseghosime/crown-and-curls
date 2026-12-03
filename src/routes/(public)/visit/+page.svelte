<script lang="ts">
  import { resolve } from '$app/paths';
  import mirror from '../../../../images/film/film-04-mirror-2400.webp';
  import mirrorSmall from '../../../../images/film/film-04-mirror-1280.webp';
  import { reveal } from '$lib/reveal';
  import { salonHours } from '$lib/salon-contact';
  import '../pages.css';

  const facts = [
    { label: 'Where', value: 'Ugbowo, Benin City' },
    { label: 'Hours', value: salonHours },
    { label: 'Bookings', value: 'Confirmed by a stylist after checking the diary' }
  ];

  const timing = [
    { time: '4–6', unit: 'hours', label: 'Braids, typically' },
    { time: '1', unit: 'hour', label: 'Wash & set, about' },
    { time: 'Ask', unit: '', label: 'An estimate for any other look' }
  ];

  const questions = [
    {
      q: 'How long should I allow?',
      a: 'Braids typically take 4–6 hours. A wash and set takes about one hour. Ask for an estimate for your chosen style when you send your enquiry.'
    },
    {
      q: 'How should I prepare?',
      a: 'Tell the salon which style you want, how your hair is currently styled and whether you plan to bring a wig or extensions. Ask whether to arrive with your hair washed or detangled.'
    },
    {
      q: 'Do I need to bring my own hair or unit?',
      a: 'Ask when you book. For braids and twists, ask which extensions to bring. For wig installations, say whether you are bringing a unit and share a photo of it.'
    },
    {
      q: 'Can I change an appointment?',
      a: 'Use the appointments page to request a change. A stylist checks the diary and confirms any new time.'
    },
    {
      q: 'Who do I contact about a previous visit?',
      a: 'Tell us what happened so a member of the salon team can follow up.',
      link: resolve('/appointments?mode=complaint')
    }
  ];
</script>

<svelte:head>
  <title>Visit &amp; help | Crown &amp; Curls</title>
  <meta
    name="description"
    content="Plan your visit to Crown & Curls in Ugbowo, Benin City: how long styles take, how to prepare and how appointments are confirmed."
  />
</svelte:head>

<section class="visit-hero">
  <img
    src={mirror}
    srcset={`${mirrorSmall} 1280w, ${mirror} 2400w`}
    sizes="100vw"
    alt="A client smiles at her finished braids in an oval brass mirror while the stylist rests her hands on her shoulders"
    width="2400"
    height="1350"
  />
  <div class="shell visit-hero-copy">
    <p class="eyebrow">Visit &amp; help</p>
    <h1>Ugbowo, <em>Benin City.</em></h1>
  </div>
</section>

<section class="shell visit-facts" aria-label="Visit details">
  <dl>
    {#each facts as fact (fact.label)}
      <div {@attach reveal}>
        <dt>{fact.label}</dt>
        <dd>{fact.value}</dd>
      </div>
    {/each}
  </dl>
</section>

<section class="visit-time" aria-labelledby="time-title">
  <div class="shell">
    <p class="eyebrow">Plan your time</p>
    <h2 id="time-title" {@attach reveal}>Settle <em>in.</em></h2>
    <ul class="visit-time-list">
      {#each timing as item, index (item.label)}
        <li {@attach reveal} style:--i={index}>
          <strong>
            {item.time}{#if item.unit}<small>{item.unit}</small>{/if}
          </strong><span>{item.label}</span>
        </li>
      {/each}
    </ul>
  </div>
</section>

<section class="shell visit-faq" aria-labelledby="faq-title">
  <div class="visit-faq-head">
    <p class="eyebrow">Questions</p>
    <h2 id="faq-title" {@attach reveal}>Good to <em>know.</em></h2>
    <a class="button button-solid" href={resolve('/appointments')}>Request a booking <span aria-hidden="true">↗</span></a>
  </div>
  <div class="visit-faq-list">
    {#each questions as item (item.q)}
      <details>
        <summary>{item.q}<span aria-hidden="true"></span></summary>
        <p>{item.a}</p>
        {#if item.link}<p><a class="text-link" href={item.link}>Report a problem</a></p>{/if}
      </details>
    {/each}
  </div>
</section>
