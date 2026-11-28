<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { asset, resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import { answerSalonQuestion, chatQuestionLimit, chatSuggestions, type ChatAnswer } from '$lib/salon-chat';

  const links = {
    appointment: { href: resolve('/appointments'), label: 'Request an appointment' },
    change: { href: resolve('/appointments?mode=change'), label: 'Change or cancel a booking' },
    visit: { href: resolve('/visit'), label: 'Visit details' },
    styles: { href: resolve('/styles'), label: 'Browse styles' }
  };

  type Turn = { id: number; question: string; answer: ChatAnswer };
  let dialog: HTMLDialogElement;
  let launcher: HTMLButtonElement;
  let conversation: HTMLDivElement;
  let input: HTMLInputElement;
  let draft = $state('');
  let open = $state(false);
  let ready = $state(false);
  let turns = $state<Turn[]>([]);
  let nextId = 0;
  onMount(() => {
    ready = true;
  });

  function show() {
    dialog.showModal();
    open = true;
  }

  function dismiss() {
    open = false;
    launcher.focus();
  }

  async function ask(question: string) {
    const text = question.trim().slice(0, chatQuestionLimit);
    if (!text) return;
    turns = [...turns.slice(-11), { id: ++nextId, question: text, answer: answerSalonQuestion(text) }];
    draft = '';
    await tick();
    conversation.scrollTop = conversation.scrollHeight;
    input.focus({ preventScroll: true });
  }

  afterNavigate(() => {
    if (dialog?.open) dialog.close();
  });
</script>

<button
  class="salon-chat-launcher"
  type="button"
  bind:this={launcher}
  disabled={!ready}
  aria-haspopup="dialog"
  aria-controls="salon-chat"
  aria-expanded={open}
  onclick={show}
>
  <img src={asset('/favicon.svg')} alt="" width="27" height="27" />
  <span>Ask the salon</span>
</button>

<dialog id="salon-chat" class="salon-chat" aria-labelledby="salon-chat-title" bind:this={dialog} onclose={dismiss} data-lenis-prevent>
  <div class="salon-chat-inner">
    <header class="salon-chat-head">
      <img src={asset('/favicon.svg')} alt="" width="44" height="44" />
      <div>
        <p>Crown &amp; Curls</p>
        <h2 id="salon-chat-title">Ask the <em>salon.</em></h2>
      </div>
      <button class="salon-chat-close" type="button" aria-label="Close chat" onclick={() => dialog.close()}>×</button>
    </header>
    <div class="salon-chat-log" role="log" aria-label="Conversation" aria-live="polite" aria-relevant="additions" bind:this={conversation}>
      <div class="salon-chat-message">
        <p>Hi! Ask me about hairstyles, preparing for your visit or requesting an appointment.</p>
      </div>
      {#if turns.length === 0}
        <div class="salon-chat-suggestions" role="group" aria-label="Suggested questions">
          {#each chatSuggestions as question (question)}
            <button type="button" onclick={() => ask(question)}>{question}</button>
          {/each}
        </div>
      {/if}
      {#each turns as { id, question, answer } (id)}
        <div class="salon-chat-message salon-chat-guest">
          <p><span class="visually-hidden">You: </span>{question}</p>
        </div>
        <div class="salon-chat-message">
          <p><span class="visually-hidden">Salon assistant: </span>{answer.text}</p>
          {#if answer.link}
            {@const link = links[answer.link]}
            <a href={link.href}>{link.label} <span aria-hidden="true">↗</span></a>
          {/if}
        </div>
      {/each}
    </div>
    <form
      class="salon-chat-form"
      onsubmit={event => {
        event.preventDefault();
        void ask(draft);
      }}
    >
      <label for="salon-chat-question" class="visually-hidden">Your question</label>
      <input
        id="salon-chat-question"
        type="text"
        placeholder="Ask a question…"
        autocomplete="off"
        bind:value={draft}
        bind:this={input}
        maxlength={chatQuestionLimit}
        required
      />
      <button type="submit" disabled={!draft.trim()}>Send <span aria-hidden="true">↑</span></button>
    </form>
  </div>
</dialog>
