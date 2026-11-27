import { redirect } from '@sveltejs/kit';
import { finishStaffLogin, staffPath } from '$lib/server/staff/auth';
import type { RequestHandler } from './$types';

export const GET: RequestHandler = async ({ cookies, url }) => {
  const result = await finishStaffLogin(cookies, url);
  redirect(303, result ? staffPath + '?signin=' + result : staffPath);
};
