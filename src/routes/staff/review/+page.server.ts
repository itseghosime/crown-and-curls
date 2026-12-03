import { env } from '$env/dynamic/private';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';
import { signed, staffSettings, verified } from '$lib/server/staff/auth';
import { readStaffDiary } from '$lib/server/staff/diary';
import { forStaffReview } from '$lib/server/staff/review';
import { staffDateInput, type StaffPageData } from '$lib/staff';
import { fail, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';

const path = '/staff/review';
const cookieName = 'crown_staff_review';
const sessionSeconds = 2 * 60 * 60;
const reviewerEmail = 'reviewer@crownandcurls.example';

function reviewSettings(url: URL) {
  const staff = staffSettings();
  const password = env.STAFF_REVIEW_PASSWORD;
  if (!staff || staff.origin !== url.origin || !password || password.length < 16) return null;
  const key = createHmac('sha256', staff.secret).update(cookieName).update('\0').update(password).digest('hex');
  return { key, password };
}

export const load: PageServerLoad = async ({ cookies, url }): Promise<StaffPageData> => {
  const settings = reviewSettings(url);
  const session = settings && verified<{ expires: number }>(cookies.get(cookieName), settings.key);
  const data: StaffPageData = {
    mode: settings ? 'review' : 'unavailable',
    today: staffDateInput(new Date().toISOString()).slice(0, 10),
    signinError: '',
    staff: session ? { email: 'Capstone reviewer', demo: false } : null,
    diary: null,
    error: ''
  };
  if (!session || !settings) return data;
  try {
    return { ...data, diary: forStaffReview(await readStaffDiary(), settings.key) };
  } catch {
    return { ...data, error: 'The live diary is unavailable. Refresh to try again.' };
  }
};

export const actions: Actions = {
  signIn: async ({ cookies, url, request }) => {
    const settings = reviewSettings(url);
    if (!settings) return fail(503, { message: 'The reviewer login is unavailable.' });
    const data = await request.formData();
    const hash = (value: string) => createHash('sha256').update(value).digest();
    const password = hash(String(data.get('password') ?? ''));
    const passwordMatches = timingSafeEqual(password, hash(settings.password));
    if (
      String(data.get('email') ?? '')
        .trim()
        .toLowerCase() !== reviewerEmail ||
      !passwordMatches
    ) {
      return fail(401, { message: 'Use the reviewer email and password supplied with the submission.' });
    }
    const expires = Date.now() + sessionSeconds * 1000;
    cookies.set(cookieName, signed({ expires }, settings.key), {
      path,
      httpOnly: true,
      sameSite: 'lax',
      secure: url.protocol === 'https:',
      maxAge: sessionSeconds
    });
    redirect(303, path);
  },
  signOut: ({ cookies }) => {
    cookies.delete(cookieName, { path });
    redirect(303, path);
  }
};
