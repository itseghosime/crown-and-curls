import { dev } from '$app/environment';
import { env } from '$env/dynamic/private';
import type { Cookies } from '@sveltejs/kit';
import { createHash, createHmac, randomBytes, timingSafeEqual } from 'node:crypto';

export const staffPath = '/staff';
const sessionCookie = 'crown_staff';
const passwordCookie = 'crown_staff_password';
const flowCookie = 'crown_staff_login';
const demoSecret = randomBytes(32).toString('hex');
const sessionSeconds = 8 * 60 * 60;
const passwordSessionSeconds = 2 * 60 * 60;
const loopback = new Set(['localhost', '127.0.0.1', '[::1]']);

type StaffSession = { id: string; email: string; demo: boolean; expires: number };
type LoginFlow = { state: string; verifier: string; expires: number };

function httpsUrl(value: string | undefined) {
  if (!value) return null;
  try {
    return new URL(value);
  } catch {
    return null;
  }
}

export function staffSettings() {
  const site = httpsUrl(env.STAFF_ORIGIN);
  const script = httpsUrl(env.STAFF_BRIDGE_URL);
  const secret = env.STAFF_SESSION_SECRET;
  const bridgeSecret = env.STAFF_BRIDGE_SECRET;
  const clientId = env.STAFF_GOOGLE_CLIENT_ID;
  const clientSecret = env.STAFF_GOOGLE_CLIENT_SECRET;
  const staff = new Set(
    (env.STAFF_ALLOWED_EMAILS ?? '')
      .split(',')
      .map(email => email.trim().toLowerCase())
      .filter(Boolean)
  );
  if (
    !site ||
    (site.protocol !== 'https:' && !(site.protocol === 'http:' && loopback.has(site.hostname))) ||
    site.href !== site.origin + '/' ||
    !script ||
    script.origin !== 'https://script.google.com' ||
    !/^\/macros\/s\/[\w-]+\/exec$/.test(script.pathname) ||
    script.search ||
    script.hash ||
    !clientId ||
    !clientSecret ||
    !staff.size ||
    !secret ||
    secret.length < 32 ||
    !bridgeSecret ||
    bridgeSecret.length < 32 ||
    secret === bridgeSecret
  )
    return null;
  return { origin: site.origin, script: script.href, secret, bridgeSecret, clientId, clientSecret, staff };
}

export function staffMode(url: URL) {
  const settings = staffSettings();
  if (settings) return settings.origin === url.origin ? 'google' : 'unavailable';
  if (dev && env.STAFF_DEMO === '1' && loopback.has(url.hostname)) return 'demo';
  return 'unavailable';
}

function passwordAccount(url: URL, settings = staffSettings()) {
  if (!settings || settings.origin !== url.origin || !env.STAFF_PASSWORD_ACCOUNT) return null;
  try {
    const account = JSON.parse(env.STAFF_PASSWORD_ACCOUNT);
    const email = typeof account?.email === 'string' ? account.email.trim().toLowerCase() : '';
    const password = account?.password;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || typeof password !== 'string' || password.length < 32 || password.length > 256) {
      return null;
    }
    const key = createHmac('sha256', settings.secret).update('staff-password\0').update(email).update('\0').update(password).digest('hex');
    return { email, password, key };
  } catch {
    return null;
  }
}

export function staffPasswordEnabled(url: URL) {
  return passwordAccount(url) !== null;
}

function signed<T>(value: T, secret: string) {
  const payload = Buffer.from(JSON.stringify(value)).toString('base64url');
  const signature = createHmac('sha256', secret).update(payload).digest('base64url');
  return payload + '.' + signature;
}

function verified<T extends { expires: number }>(value: string | undefined, secret: string): T | null {
  if (!value || value.length > 4096) return null;
  const [body, signature, extra] = value.split('.');
  if (!body || !signature || extra !== undefined) return null;
  const expected = createHmac('sha256', secret).update(body).digest();
  const actual = Buffer.from(signature, 'base64url');
  if (expected.length !== actual.length || !timingSafeEqual(expected, actual)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, 'base64url').toString()) as T;
    return Number.isFinite(data?.expires) && data.expires > Date.now() ? data : null;
  } catch {
    return null;
  }
}

function cookieOptions(url: URL, maxAge: number) {
  return { path: staffPath, httpOnly: true, sameSite: 'lax' as const, secure: url.protocol === 'https:', maxAge };
}

export function staffSession(cookies: Cookies, url: URL) {
  const settings = staffSettings();
  const mode = staffMode(url);
  if (!settings && mode !== 'demo') return null;
  if (settings && url.origin !== settings.origin) return null;
  const session = verified<StaffSession>(cookies.get(sessionCookie), settings?.secret ?? demoSecret);
  if (session && (mode === 'demo' ? session.demo : !session.demo && settings?.staff.has(session.email))) return session;

  const account = passwordAccount(url, settings);
  if (!account) return null;
  const passwordSession = verified<StaffSession>(cookies.get(passwordCookie), account.key);
  return passwordSession && !passwordSession.demo && passwordSession.email === account.email ? passwordSession : null;
}

export function clearStaffSession(cookies: Cookies) {
  cookies.delete(sessionCookie, { path: staffPath });
  cookies.delete(passwordCookie, { path: staffPath });
  cookies.delete(flowCookie, { path: staffPath });
}

function createSession(cookies: Cookies, url: URL, email: string, demo: boolean, secret: string) {
  const session: StaffSession = { id: randomBytes(24).toString('base64url'), email, demo, expires: Date.now() + sessionSeconds * 1000 };
  cookies.set(sessionCookie, signed(session, secret), cookieOptions(url, sessionSeconds));
}

export function signInWithStaffPassword(cookies: Cookies, url: URL, email: string, password: string) {
  const account = passwordAccount(url);
  if (!account) return 'unavailable';
  const digest = (value: string) => createHash('sha256').update(value).digest();
  const matches = timingSafeEqual(digest(password), digest(account.password));
  if (email.trim().toLowerCase() !== account.email || !matches) return 'denied';
  clearStaffSession(cookies);
  const session: StaffSession = {
    id: randomBytes(24).toString('base64url'),
    email: account.email,
    demo: false,
    expires: Date.now() + passwordSessionSeconds * 1000
  };
  cookies.set(passwordCookie, signed(session, account.key), cookieOptions(url, passwordSessionSeconds));
  return null;
}

export function startStaffLogin(cookies: Cookies, url: URL) {
  if (staffMode(url) === 'demo') {
    createSession(cookies, url, 'Demo stylist', true, demoSecret);
    return staffPath;
  }
  const settings = staffSettings();
  if (!settings || settings.origin !== url.origin) return null;
  const state = randomBytes(32).toString('base64url');
  const verifier = randomBytes(32).toString('base64url');
  cookies.set(flowCookie, signed<LoginFlow>({ state, verifier, expires: Date.now() + 600_000 }, settings.secret), cookieOptions(url, 600));
  const destination = new URL('https://accounts.google.com/o/oauth2/v2/auth');
  destination.search = new URLSearchParams({
    client_id: settings.clientId,
    redirect_uri: settings.origin + staffPath + '/callback',
    response_type: 'code',
    scope: 'openid email',
    state,
    code_challenge: createHash('sha256').update(verifier).digest('base64url'),
    code_challenge_method: 'S256',
    prompt: 'select_account'
  }).toString();
  return destination.href;
}

export async function finishStaffLogin(cookies: Cookies, url: URL) {
  const settings = staffSettings();
  if (!settings || settings.origin !== url.origin) return 'unavailable';
  const flow = verified<LoginFlow>(cookies.get(flowCookie), settings.secret);
  cookies.delete(flowCookie, { path: staffPath });
  const state = url.searchParams.get('state');
  const code = url.searchParams.get('code');
  if (!flow || !state || flow.state !== state || !code) return 'signin';

  try {
    const token = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      redirect: 'error',
      body: new URLSearchParams({
        client_id: settings.clientId,
        client_secret: settings.clientSecret,
        redirect_uri: settings.origin + staffPath + '/callback',
        grant_type: 'authorization_code',
        code,
        code_verifier: flow.verifier
      }),
      signal: AbortSignal.timeout(12000)
    });
    if (!token.ok) return 'signin';
    const { access_token } = await token.json();
    if (typeof access_token !== 'string' || !access_token) return 'signin';
    const profile = await fetch('https://openidconnect.googleapis.com/v1/userinfo', {
      redirect: 'error',
      headers: { Authorization: 'Bearer ' + access_token },
      signal: AbortSignal.timeout(12000)
    });
    if (!profile.ok) return 'signin';
    const identity = await profile.json();
    const email = typeof identity.email === 'string' ? identity.email.toLowerCase() : '';
    if (!identity.sub || identity.email_verified !== true || !settings.staff.has(email)) return 'denied';
    cookies.delete(passwordCookie, { path: staffPath });
    createSession(cookies, url, email, false, settings.secret);
    return null;
  } catch {
    return 'signin';
  }
}
