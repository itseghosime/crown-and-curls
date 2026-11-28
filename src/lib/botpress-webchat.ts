type WebchatEvent = 'webchat:initialized' | 'webchat:opened' | 'webchat:closed';
export type BotpressWebchat = {
  open: () => void;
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

function loadScript(source: string, signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    const script = document.createElement('script');
    script.src = source;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('The chat script could not load.'));
    signal.addEventListener(
      'abort',
      () => {
        script.remove();
        reject(signal.reason);
      },
      { once: true }
    );
    document.head.append(script);
  });
}

export async function loadBotpress() {
  if (!hasBotpress || !settings) throw new Error('Botpress is not configured.');
  const signal = AbortSignal.timeout(10_000);
  await loadScript(library, signal);
  const webchat = (window as Window & { botpress?: BotpressWebchat }).botpress;
  if (!webchat) throw new Error('The chat library could not start.');

  let unsubscribe: (() => void) | undefined;
  const initialized = new Promise<void>((resolve, reject) => {
    unsubscribe = webchat.on('webchat:initialized', resolve);
    signal.addEventListener('abort', () => reject(signal.reason), { once: true });
  });

  try {
    await Promise.all([initialized, loadScript(settings, signal)]);
    webchat.config?.({ configuration: { color: '#8a4656', themeMode: 'light' } });
    return webchat;
  } finally {
    unsubscribe?.();
  }
}
