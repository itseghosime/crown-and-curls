type WebchatEvent = 'webchat:initialized' | 'webchat:ready' | 'webchat:closed';
export type BotpressWebchat = {
  open: () => void;
  close: () => void;
  config?: (options: { configuration: { color: string; themeMode: 'light' } }) => void;
  on: (event: WebchatEvent, callback: () => void) => () => void;
};

const settings = import.meta.env.VITE_BOTPRESS_CONFIG_URL?.trim();
const library = import.meta.env.VITE_BOTPRESS_INJECT_URL?.trim() || 'https://cdn.botpress.cloud/webchat/v3.3/inject.js';

export const hasBotpress = Boolean(
  settings &&
  /^https:\/\/files\.bpcontent\.cloud\/[\w/-]+\.js$/.test(settings) &&
  /^https:\/\/cdn\.botpress\.cloud\/webchat\/v\d+\.\d+(?:\.\d+)?\/inject\.js$/.test(library)
);

let warmed = false;

export function warmBotpress() {
  if (!hasBotpress || !settings || warmed) return;
  warmed = true;

  const connection = document.createElement('link');
  connection.rel = 'preconnect';
  connection.href = 'https://webchat.botpress.cloud';
  connection.crossOrigin = 'anonymous';
  document.head.append(connection);

  // Fetch both scripts together, but wait for a guest to open chat before executing either.
  for (const source of [library, settings]) {
    const script = document.createElement('link');
    script.rel = 'preload';
    script.as = 'script';
    script.href = source;
    script.fetchPriority = 'low';
    document.head.append(script);
  }
}

function loadScript(source: string, signal: AbortSignal) {
  signal.throwIfAborted();
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = source;
    script.async = true;
    const abort = () => {
      script.remove();
      reject(signal.reason);
    };
    script.onload = () => {
      signal.removeEventListener('abort', abort);
      resolve();
    };
    script.onerror = () => {
      signal.removeEventListener('abort', abort);
      script.remove();
      reject(new Error('The chat script could not load.'));
    };
    signal.addEventListener('abort', abort, { once: true });
    document.head.append(script);
  });
}

async function waitForEvent(webchat: BotpressWebchat, event: WebchatEvent, signal: AbortSignal, start: () => void | Promise<void>) {
  signal.throwIfAborted();
  let unsubscribe: (() => void) | undefined;
  let abort: (() => void) | undefined;
  const emitted = new Promise<void>((resolve, reject) => {
    unsubscribe = webchat.on(event, resolve);
    abort = () => reject(signal.reason);
    signal.addEventListener('abort', abort, { once: true });
  });
  try {
    await Promise.all([emitted, Promise.resolve().then(start)]);
  } finally {
    unsubscribe?.();
    if (abort) signal.removeEventListener('abort', abort);
  }
}

export async function openBotpress() {
  if (!hasBotpress || !settings) throw new Error('Botpress is not configured.');
  warmBotpress();
  const configSource = settings;
  const signal = AbortSignal.timeout(10_000);
  await loadScript(library, signal);
  const webchat = (window as Window & { botpress?: BotpressWebchat }).botpress;
  if (!webchat) throw new Error('The chat library could not start.');

  await waitForEvent(webchat, 'webchat:initialized', signal, () => loadScript(configSource, signal));
  webchat.config?.({ configuration: { color: '#8a4656', themeMode: 'light' } });
  try {
    await waitForEvent(webchat, 'webchat:ready', signal, () => webchat.open());
    return webchat;
  } catch (error) {
    webchat.close();
    throw error;
  }
}
