<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { asset, resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import { hasBotpress, loadBotpress, type BotpressWebchat } from '$lib/botpress-webchat';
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
  let connecting = $state(false);
  let turns = $state<Turn[]>([]);
  let nextId = 0;
  let hosted: BotpressWebchat | undefined;
  let offline = false;
  onMount(() => {
    ready = true;
  });

  async function show() {
    if (hosted || connecting) return;
    if (hasBotpress && !offline) {
      connecting = true;
      try {
        const webchat = await loadBotpress();
        webchat.on('webchat:opened', () => (open = true));
        webchat.on('webchat:closed', dismiss);
        webchat.open();
        hosted = webchat;
        return;
      } catch {
        offline = true;
      } finally {
        connecting = false;
      }
    }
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
  id="crown-chat-toggle"
  class="salon-chat-launcher"
  type="button"
  bind:this={launcher}
  disabled={!ready}
  aria-label="Ask the salon"
  aria-haspopup="dialog"
  aria-controls={hasBotpress ? undefined : 'salon-chat'}
  aria-expanded={open}
  aria-busy={connecting}
  onclick={show}
>
  <svg viewBox="0 0 24 24" aria-hidden="true" width="31" height="31">
    <path d="M3 17.5 4.6 8l4.4 4 3-6.5 3 6.5 4.4-4L21 17.5Z" /><path d="M4 20h16" />
  </svg>
</button>
{#if connecting}<p class="salon-chat-connecting" role="status">Opening salon chat…</p>{/if}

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
        <p>Hey, welcome to Crown &amp; Curls. What look are you thinking about? I can help you plan it or find the right booking link.</p>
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
