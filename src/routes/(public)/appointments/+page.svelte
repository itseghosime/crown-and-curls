<script lang="ts">
  import { resolve } from '$app/paths';
  import { lookLink } from '$lib/links';
  import { browser } from '$app/environment';
  import { page } from '$app/state';
  import { categories } from '$lib/catalog';
  import { enquiryModes } from '$lib/salon-contact';
  import { drift } from '$lib/motion';
  import { reveal } from '$lib/reveal';
  import portrait from '../../../../images/updo-front.webp';
  import '../pages.css';

  const services = categories.flatMap(category =>
    category.services.map(service => ({ ...service, value: category.slug + '/' + service.slug, category }))
  );
  const formUrl = import.meta.env.VITE_ENQUIRY_FORM_URL?.trim();
  const serviceParam = import.meta.env.VITE_ENQUIRY_SERVICE_PARAM?.trim();
  const modeParam = import.meta.env.VITE_ENQUIRY_MODE_PARAM?.trim();
  // A look chosen on a style page arrives as ?service=category/slug. The visitor can still change it
  // (a writable $derived). Query strings only exist in the browser on this prerendered page.
  let selected = $derived.by(() => {
    if (!browser) return '';
    const fromStyle = page.url.searchParams.get('service') ?? '';
    return services.some(item => item.value === fromStyle) ? fromStyle : '';
  });
  let mode = $derived.by<keyof typeof enquiryModes>(() => {
    const value = browser ? page.url.searchParams.get('mode') : null;
    return value === 'change' || value === 'complaint' ? value : 'request';
  });

  let chosen = $derived(services.find(item => item.value === selected));

  let formLink = $derived.by(() => {
    if (!formUrl) return;
    try {
      const url = new URL(formUrl);
      if (!['http:', 'https:'].includes(url.protocol)) return;
      if (modeParam) url.searchParams.set(modeParam, enquiryModes[mode]);
      if (serviceParam) {
        if (mode === 'request' && chosen) url.searchParams.set(serviceParam, chosen.name);
        else url.searchParams.delete(serviceParam);
      }
      return url.href;
    } catch {
      return;
    }
  });

  const next = [
    {
      title: 'You send a request',
      text: 'Through the salon’s enquiry form, with your contact details, the look and the days that suit you.'
    },
    {
      title: 'The salon reads it',
      text: 'Your request goes to the salon for review. Longer Saturday styles and complaints get a personal follow-up.'
    },
    { title: 'A stylist confirms', text: 'A stylist checks the diary and contacts you to agree a time. Nothing is booked until then.' }
  ];
</script>

<svelte:head>
  <title>Appointments | Crown &amp; Curls</title>
  <meta
    name="description"
    content="Request an appointment at Crown & Curls in Ugbowo, Benin City. Choose your look and a stylist confirms your time after checking the diary."
  />
</svelte:head>

<section class="book">
  <div class="shell book-inner">
    <figure class="book-photo" {@attach drift(6)}>
      <img src={portrait} alt="Finished cornrows swept into a high braided bun, seen from the front" width="591" height="741" />
    </figure>

    <div class="book-panel">
      <p class="eyebrow">Appointments</p>
      <h1>Request your <em>chair.</em></h1>
      <p class="book-lede">Choose a look and send a request. A stylist checks the diary and confirms your time.</p>

      <fieldset class="book-step">
        <legend><span>01</span> What would you like to do?</legend>
        <div class="book-modes">
          <label class:is-on={mode === 'request'}>
            <input type="radio" value="request" bind:group={mode} />
            <strong>{enquiryModes.request}</strong>
            <small>A new visit for a look you choose.</small>
          </label>
          <label class:is-on={mode === 'change'}>
            <input type="radio" value="change" bind:group={mode} />
            <strong>{enquiryModes.change}</strong>
            <small>An appointment that is already confirmed.</small>
          </label>
          <label class:is-on={mode === 'complaint'}>
            <input type="radio" value="complaint" bind:group={mode} />
            <strong>{enquiryModes.complaint}</strong>
            <small>Ask the salon to follow up about a past visit.</small>
          </label>
        </div>
      </fieldset>

      {#if mode === 'request'}
        <div class="book-step">
          <label class="book-label" for="appointment-style"><span>02</span> Choose your look</label>
          <div class="book-select">
            <select id="appointment-style" bind:value={selected}>
              <option value="">I’m not sure yet</option>
              {#each categories as category (category.slug)}
                <optgroup label={category.name}>
                  {#each category.services as service (service.slug)}
                    <option value={category.slug + '/' + service.slug}>{service.name}</option>
                  {/each}
                </optgroup>
              {/each}
            </select>
          </div>
          {#if chosen}
            <a class="book-chosen" href={lookLink(chosen.value)}>
              {#if chosen.image}<img src={chosen.image.src} alt="" width="860" height="1075" />{:else}<span
                  class="book-chosen-mark"
                  aria-hidden="true"
                >
                  {chosen.name.charAt(0)}
                </span>{/if}
              <span>
                <small>{chosen.category.name}</small><strong>{chosen.name}</strong><em>
                  {chosen.duration ?? 'Time confirmed when you book'}
                </em>
              </span>
              <span aria-hidden="true">↗</span>
            </a>
          {:else}
            <p class="book-hint">Not sure? Describe the look in your enquiry, or <a href={resolve('/styles')}>browse the styles</a>.</p>
          {/if}
        </div>
      {:else if mode === 'change'}
        <div class="book-step">
          <p class="book-label"><span>02</span> Tell us what to change</p>
          <p class="book-hint">
            Include the name, day and look of your existing appointment and what you would like instead. A stylist confirms any new time.
          </p>
        </div>
      {:else}
        <div class="book-step">
          <p class="book-label"><span>02</span> Tell us what happened</p>
          <p class="book-hint">Include the date and service if you remember them. A member of the salon team will review your report.</p>
        </div>
      {/if}

      <div class="book-step">
        <p class="book-label"><span>03</span> Send the enquiry</p>
        {#if formLink}
          <a class="button button-solid book-send" href={formLink} rel="external">
            {mode === 'complaint' ? 'Open report form' : 'Open enquiry form'} <span aria-hidden="true">↗</span>
          </a>
        {:else}
          <p class="book-closed">The salon’s appointment request form is currently unavailable.</p>
        {/if}
      </div>
    </div>
  </div>
</section>

<section class="steps-band" aria-labelledby="next-title">
  <div class="shell">
    <p class="eyebrow">What happens next</p>
    <h2 id="next-title" {@attach reveal}>Three steps to <em>your crown.</em></h2>
    <ol class="steps-list">
      {#each next as step, index (step.title)}
        <li {@attach reveal} style:--i={index}>
          <span>0{index + 1}</span>
          <h3>{step.title}</h3>
          <p>{step.text}</p>
        </li>
      {/each}
    </ol>
  </div>
</section>

<section class="tips shell" aria-labelledby="tips-title">
  <h2 id="tips-title" {@attach reveal}>In your <em>enquiry.</em></h2>
  <ul>
    <li>The days and times that usually suit you</li>
    <li>A front and back reference photo of the look</li>
    <li>How your hair is styled now</li>
    <li>Whether you are bringing a wig, a unit or extensions</li>
  </ul>
</section>
