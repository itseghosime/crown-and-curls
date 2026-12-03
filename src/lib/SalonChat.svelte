<script lang="ts">
  import { afterNavigate } from '$app/navigation';
  import { asset, resolve } from '$app/paths';
  import { onMount, tick } from 'svelte';
  import {
    botpressChatRoot,
    enableBotpressKeyboardLinks,
    hasBotpress,
    openBotpress,
    warmBotpress,
    type BotpressWebchat
  } from '$lib/botpress-webchat';
  import { answerSalonQuestion, chatQuestionLimit, chatSuggestions, type ChatAnswer } from '$lib/salon-chat';

  const links = {
    appointment: { href: resolve('/appointments'), label: 'Request an appointment' },
    change: { href: resolve('/appointments?mode=change'), label: 'Change or cancel a booking' },
    complaint: { href: resolve('/appointments?mode=complaint'), label: 'Report a problem' },
    visit: { href: resolve('/visit'), label: 'Visit details' },
    styles: { href: resolve('/styles'), label: 'Browse styles' }
  };

  type Turn = { id: number; question: string; answer: ChatAnswer };
  let dialog: HTMLDialogElement;
  let launcher: HTMLButtonElement;
  let conversation = $state<HTMLDivElement>();
  let input = $state<HTMLInputElement>();
  let draft = $state('');
  let queued = $state('');
  let sending = $state(false);
  let open = $state(false);
  let ready = $state(false);
  let connecting = $state(false);
  let turns = $state<Turn[]>([]);
  let nextId = 0;
  let hosted = $state.raw<BotpressWebchat>();
  let offline = $state(false);
  let stopKeyboardLinks: (() => void) | undefined;
  const joining = $derived(connecting || Boolean(hosted && open));
  onMount(() => {
    ready = true;
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    if (!connection?.saveData) warmBotpress();
    return () => stopKeyboardLinks?.();
  });

  async function show() {
    if (dialog.open) return;
    if (hosted) {
      hosted.open();
      return;
    }
    const shouldConnect = hasBotpress && !offline && !connecting;
    if (shouldConnect) connecting = true;
    dialog.showModal();
    open = true;
    if (!shouldConnect) return;

    try {
      const webchat = await openBotpress();
      if (!dialog.isConnected) {
        webchat.close();
        return;
      }
      hosted = webchat;
      stopKeyboardLinks = enableBotpressKeyboardLinks(links);
      webchat.on('webchat:closed', () => launcher.focus());
      if (!dialog.open) {
        webchat.close();
        return;
      }
    } catch {
      offline = true;
    } finally {
      connecting = false;
    }

    if (dialog.open && (queued || (hosted && !draft.trim() && document.activeElement !== input))) await continueChat();
  }

  async function continueChat() {
    if (sending || !dialog.open) return;
    if (!hosted) {
      const question = queued;
      queued = '';
      if (question) await ask(question);
      return;
    }

    if (queued) {
      const question = queued;
      sending = true;
      try {
        await hosted.sendMessage(question);
      } catch {
        hosted.close();
        hosted = undefined;
        offline = true;
        if (dialog.open && queued) await ask(question);
        return;
      } finally {
        queued = '';
        sending = false;
      }
    }

    if (!dialog.open) return;
    open = false;
    dialog.close();

    await tick();
    if (document.activeElement === launcher) {
      botpressChatRoot()?.querySelector<HTMLElement>('.bpComposerInput')?.focus({ preventScroll: true });
    }
  }

  function dismiss() {
    if (!open || dialog.open) return;
    open = false;
    if (queued && !sending) {
      draft = queued;
      queued = '';
    }
    hosted?.close();
    launcher.focus();
  }

  async function submit(question: string) {
    const text = question.trim().slice(0, chatQuestionLimit);
    if (!text || queued) return;
    if (joining) {
      queued = text;
      draft = '';
      if (hosted) await continueChat();
    } else {
      await ask(text);
    }
  }

  async function ask(question: string) {
    const text = question.trim().slice(0, chatQuestionLimit);
    if (!text) return;
    turns = [...turns.slice(-11), { id: ++nextId, question: text, answer: answerSalonQuestion(text) }];
    draft = '';
    await tick();
    if (conversation) conversation.scrollTop = conversation.scrollHeight;
    input?.focus({ preventScroll: true });
  }

  afterNavigate(() => {
    if (dialog?.open) dialog.close();
  });
</script>

<!-- Keep Botpress’s built-in launcher hidden. The site opens Webchat through its SDK. -->
{#if hasBotpress}<span id="crown-chat-toggle" hidden></span>{/if}
<button
  class="salon-chat-launcher"
  type="button"
  bind:this={launcher}
  disabled={!ready}
  aria-label="Ask the salon"
  aria-haspopup="dialog"
  aria-controls={hosted ? undefined : 'salon-chat'}
  aria-expanded={hosted ? undefined : open}
  aria-busy={connecting}
  onclick={show}
>
  <svg viewBox="0 0 24 24" aria-hidden="true" width="31" height="31">
    <path d="M3 17.5 4.6 8l4.4 4 3-6.5 3 6.5 4.4-4L21 17.5Z" /><path d="M4 20h16" />
  </svg>
</button>

<dialog id="salon-chat" class="salon-chat" aria-labelledby="salon-chat-title" bind:this={dialog} onclose={dismiss} data-lenis-prevent>
  <div class="salon-chat-inner">
    <header class="salon-chat-head">
      <img src={asset('/favicon.svg')} alt="" width="44" height="44" />
      <div>
        <p>Crown &amp; Curls</p>
        <h2 id="salon-chat-title">
          {#if joining}Rosie{:else}Ask the <em>salon.</em>{/if}
        </h2>
      </div>
      <button class="salon-chat-close" type="button" aria-label="Close chat" onclick={() => dialog.close()}>×</button>
    </header>
    {#if joining}
      <div class="salon-chat-log">
        <div class="salon-chat-message">
          <p role="status">{sending ? 'Sending your question…' : connecting ? 'Connecting to Rosie…' : 'Rosie is ready.'}</p>
          <a href={links.appointment.href}>{links.appointment.label} <span aria-hidden="true">↗</span></a>
        </div>
        {#if queued}<p class="salon-chat-message salon-chat-guest">{queued}</p>{/if}
      </div>
    {:else}
      <div
        class="salon-chat-log"
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        aria-relevant="additions"
        bind:this={conversation}
      >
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
    {/if}
    <form
      class="salon-chat-form"
      onsubmit={event => {
        event.preventDefault();
        void submit(draft);
      }}
    >
      <label for="salon-chat-question" class="visually-hidden">Your question</label>
      <input
        id="salon-chat-question"
        type="text"
        placeholder={joining ? 'Ask Rosie a question…' : 'Ask a question…'}
        autocomplete="off"
        bind:value={draft}
        bind:this={input}
        maxlength={chatQuestionLimit}
        required
        readonly={Boolean(queued)}
      />
      <button type="submit" disabled={!draft.trim() || Boolean(queued)}>Send <span aria-hidden="true">↑</span></button>
    </form>
  </div>
</dialog>
