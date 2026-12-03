import { fail, redirect } from '@sveltejs/kit';
import { applyStaffAction, readStaffDiary, StaffError } from '$lib/server/staff/diary';
import {
  clearStaffSession,
  signInWithStaffPassword,
  staffMode,
  staffPasswordEnabled,
  staffPath,
  staffSession,
  startStaffLogin
} from '$lib/server/staff/auth';
import { parseStaffDate, staffDateInput, type StaffAction } from '$lib/staff';
import type { Actions, PageServerLoad } from './$types';

const messages: Record<string, string> = {
  denied: 'This Google account does not have staff access.',
  signin: 'Google sign-in was interrupted. Please try again.',
  unavailable: 'Staff sign-in is being configured.'
};

export const load: PageServerLoad = async ({ cookies, url }) => {
  const mode = staffMode(url);
  const passwordLogin = staffPasswordEnabled(url);
  const session = staffSession(cookies, url);
  const today = staffDateInput(new Date().toISOString()).slice(0, 10);
  const signinError = messages[url.searchParams.get('signin') ?? ''] ?? '';
  if (!session) return { mode, passwordLogin, today, signinError, staff: null, diary: null, error: '' };

  try {
    const diary = await readStaffDiary(session.demo ? session.id : undefined);
    return { mode, passwordLogin, today, signinError: '', staff: { email: session.email, demo: session.demo }, diary, error: '' };
  } catch (error) {
    return {
      mode,
      passwordLogin,
      today,
      signinError: '',
      staff: { email: session.email, demo: session.demo },
      diary: null,
      error: error instanceof StaffError ? error.message : 'The diary is unavailable. Please try again.'
    };
  }
};

const commands = new Set<StaffAction>(['confirm', 'offer', 'decline', 'cancel', 'refresh', 'resolve']);

export const actions: Actions = {
  signIn: ({ cookies, url }) => {
    const destination = startStaffLogin(cookies, url);
    if (!destination) return fail(503, { message: messages.unavailable });
    redirect(303, destination);
  },
  signInPassword: async ({ cookies, url, request }) => {
    if (!staffPasswordEnabled(url)) return fail(503, { message: 'Email sign-in is unavailable.' });
    const fields = await request.formData();
    const email = String(fields.get('email') ?? '');
    const password = String(fields.get('password') ?? '');
    if (email.length > 254 || password.length > 256 || signInWithStaffPassword(cookies, url, email, password)) {
      return fail(401, { message: 'The staff email or password is incorrect.' });
    }
    redirect(303, staffPath);
  },
  signOut: ({ cookies }) => {
    clearStaffSession(cookies);
    redirect(303, staffPath);
  },
  booking: async ({ cookies, url, request }) => {
    const session = staffSession(cookies, url);
    if (!session) return fail(401, { message: 'Sign in to update the diary.' });

    const fields = await request.formData();
    const value = (name: string) => String(fields.get(name) ?? '').trim();
    const id = value('id');
    const revision = value('revision');
    const action = value('action') as StaffAction;
    const stylist = value('stylist');
    const start = parseStaffDate(value('start'));
    const end = parseStaffDate(value('end'));
    const note = value('note');

    if (!/^[0-9a-f-]{36}$/i.test(id) || !/^[0-9a-f-]{36,64}$/i.test(revision) || !commands.has(action)) {
      return fail(400, { id, message: 'Choose a request and booking action.' });
    }
    if (note.length > 500) return fail(400, { id, message: 'Keep the customer note within 500 characters.' });
    if (action === 'confirm' || action === 'offer') {
      if (!stylist || stylist.length > 100) return fail(400, { id, message: 'Choose a stylist.' });
      if (!start || !end || Date.parse(start) <= Date.now() || end <= start) {
        return fail(400, { id, message: 'Choose a future start and an end after it. Times are in Lagos time.' });
      }
    }

    try {
      const result = await applyStaffAction({ action, id, revision, stylist, start, end, note }, session.demo ? session.id : undefined);
      return { id, ...result, updated: true };
    } catch (error) {
      return fail(400, {
        id,
        message: error instanceof StaffError ? error.message : 'The booking could not be updated. Refresh the diary before retrying.'
      });
    }
  }
};
