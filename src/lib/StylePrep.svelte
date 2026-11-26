<script lang="ts">
  import { reveal } from '$lib/reveal';

  // Practical preparation for a category or service, in three numbered steps on a blush band.
  type Props = { decide: string; prepare: string; bring: string; title?: string };
  let { decide, prepare, bring, title = 'Before your visit' }: Props = $props();
  let steps = $derived([
    { label: 'Decide', text: decide },
    { label: 'Prepare', text: prepare },
    { label: 'Bring', text: bring }
  ]);
</script>

<section class="style-prep" aria-labelledby="style-prep-title">
  <div class="shell">
    <div class="style-prep-head">
      <p class="eyebrow">{title}</p>
      <h2 id="style-prep-title" {@attach reveal}>Make it <em>yours.</em></h2>
    </div>
    <ol class="style-prep-steps">
      {#each steps as step, index (step.label)}
        <li {@attach reveal} style:--i={index}>
          <span class="style-prep-number">0{index + 1}</span>
          <h3>{step.label}</h3>
          <p>{step.text}</p>
        </li>
      {/each}
    </ol>
    <p class="style-prep-note">A stylist confirms every appointment after checking the diary.</p>
  </div>
</section>
