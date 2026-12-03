import { createHmac, randomUUID } from 'node:crypto';
import { staffSettings } from './auth';
import { staffStatuses, type StaffBooking, type StaffCommand, type StaffDiary } from '$lib/staff';

type StaffReply = { message: string; deliveryIssue?: boolean };
type DemoDiary = { diary: StaffDiary; lastAccess: number };
const demoDiaries = new Map<string, DemoDiary>();

export class StaffError extends Error {}

async function bridge(command: 'list' | 'action', input?: StaffCommand) {
  const settings = staffSettings();
  if (!settings) throw new StaffError('Staff access is still being configured.');
  const payload = JSON.stringify({ command, input, time: Date.now(), nonce: randomUUID() });
  const signature = createHmac('sha256', settings.bridgeSecret).update(payload).digest('hex');
  const signal = AbortSignal.timeout(25_000);
  let data;
  try {
    let response = await fetch(settings.script, {
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ payload, signature }),
      signal
    });
    if ([301, 302, 303].includes(response.status)) {
      const location = new URL(response.headers.get('Location') ?? '', settings.script);
      if (location.origin !== 'https://script.googleusercontent.com') throw new Error('Unexpected Apps Script redirect.');
      response = await fetch(location, { signal, redirect: 'error' });
    }
    if (!response.ok) throw new Error('Apps Script returned an HTTP error.');
    data = await response.json();
  } catch {
    throw new StaffError('The booking diary could not respond. Refresh before retrying an action.');
  }
  if (data?.ok !== true) throw new StaffError(typeof data?.message === 'string' ? data.message : 'The diary rejected this request.');
  return data;
}

export async function readStaffDiary(demoId?: string): Promise<StaffDiary> {
  if (demoId) return demoDiary(demoId);
  const data = await bridge('list');
  if (!Array.isArray(data.bookings) || !Array.isArray(data.stylists)) {
    throw new StaffError('The booking diary returned an unexpected response.');
  }
  const bookings = (data.bookings as StaffBooking[]).map(booking => ({
    ...booking,
    status: staffStatuses.includes(booking.status) ? booking.status : ('Needs review' as const)
  }));
  return {
    bookings,
    stylists: data.stylists.filter((name: unknown) => typeof name === 'string'),
    emailEnabled: data.emailEnabled === true
  };
}

export async function applyStaffAction(command: StaffCommand, demoId?: string): Promise<StaffReply> {
  if (demoId) return demoAction(demoDiary(demoId), command);
  const data = await bridge('action', command);
  return { message: typeof data.message === 'string' ? data.message : 'Booking updated.', deliveryIssue: data.deliveryIssue === true };
}

function demoDiary(id: string) {
  const now = Date.now();
  for (const [key, value] of demoDiaries) {
    if (value.lastAccess < now - 8 * 3_600_000) demoDiaries.delete(key);
  }
  const existing = demoDiaries.get(id);
  if (existing) {
    existing.lastAccess = now;
    return existing.diary;
  }
  if (demoDiaries.size >= 100) {
    const oldest = [...demoDiaries].sort((a, b) => a[1].lastAccess - b[1].lastAccess)[0];
    if (oldest) demoDiaries.delete(oldest[0]);
  }
  const received = new Date(now - 5_400_000).toISOString();
  const day = new Date(now + 3 * 86_400_000).toISOString().slice(0, 10);
  const start = day + 'T09:00:00.000Z';
  const end = day + 'T10:00:00.000Z';
  const seed = (customer: string, fields: Partial<StaffBooking>): StaffBooking => ({
    id: randomUUID(),
    revision: randomUUID(),
    received,
    customer,
    email: customer.toLowerCase().split(' ').join('.') + '@example.com',
    service: '',
    preferred: '',
    details: '',
    kind: 'appointment',
    status: 'Pending',
    stylist: '',
    start: '',
    end: '',
    proposedStart: '',
    proposedEnd: '',
    notification: 'Sent',
    hasEvent: false,
    retryable: false,
    ...fields
  });
  const diary: StaffDiary = {
    stylists: ['Joy', 'Osas'],
    emailEnabled: true,
    bookings: [
      seed('Amara Cole', { service: 'Knotless braids', preferred: 'Weekday mornings', details: 'Medium braids with a centre part.' }),
      seed('Nosa Williams', {
        service: 'Glueless wig installation',
        preferred: 'Friday afternoon',
        details: 'Bringing a glueless lace unit.'
      }),
      seed('Ada James', { kind: 'change', service: 'Wash & set', details: 'Please move the appointment to a later time.' }),
      seed('Efe Cole', { kind: 'complaint', details: 'I would like to speak with the salon about my last visit.' }),
      seed('Ada James', {
        service: 'Wash & set',
        stylist: 'Joy',
        status: 'Confirmed',
        start,
        end,
        proposedStart: start,
        proposedEnd: end,
        hasEvent: true
      })
    ]
  };
  demoDiaries.set(id, { diary, lastAccess: now });
  return diary;
}

function demoAction(diary: StaffDiary, command: StaffCommand): StaffReply {
  const booking = diary.bookings.find(row => row.id === command.id);
  if (!booking) throw new StaffError('This request is no longer in the diary.');
  if (command.revision !== booking.revision) throw new StaffError('This request has changed. Refresh and try again.');
  const open = booking.status === 'Pending';
  const confirmed = booking.status === 'Confirmed';
  const { stylist, start, end } = command;
  let message: string;
  let notify = true;
  switch (command.action) {
    case 'confirm':
    case 'offer': {
      if (booking.kind !== 'appointment' || !(open || (confirmed && command.action === 'confirm'))) {
        throw new StaffError('Choose an eligible appointment request.');
      }
      if (!diary.stylists.includes(stylist) || (confirmed && booking.stylist !== stylist))
        throw new StaffError('Choose the appointed stylist.');
      if (
        diary.bookings.some(
          row => row.id !== booking.id && row.status === 'Confirmed' && row.stylist === stylist && start < row.end && end > row.start
        )
      ) {
        throw new StaffError('This stylist is busy during the proposed time. Pick another time.');
      }
      Object.assign(booking, { stylist, proposedStart: start, proposedEnd: end });
      if (command.action === 'confirm') {
        notify = !confirmed || booking.start !== start || booking.end !== end;
        Object.assign(booking, { status: 'Confirmed', start, end, hasEvent: true });
        message = confirmed ? 'Appointment rescheduled.' : 'Appointment confirmed.';
      } else {
        message = 'Alternative time offered. The request remains pending.';
      }
      break;
    }
    case 'decline':
      if (!open || booking.kind === 'complaint') throw new StaffError('Only a pending appointment or change can be declined.');
      booking.status = 'Declined';
      message = 'Request declined.';
      break;
    case 'cancel':
      if (!confirmed) throw new StaffError('Choose the original confirmed appointment.');
      Object.assign(booking, { status: 'Cancelled', start: '', end: '' });
      message = 'Appointment cancelled.';
      break;
    case 'resolve':
      if (!open || booking.kind === 'appointment') throw new StaffError('Choose a pending change request or visit report.');
      booking.status = 'Resolved';
      message = booking.kind === 'complaint' ? 'Visit report marked resolved.' : 'Change request marked resolved.';
      notify = false;
      break;
    case 'refresh':
      if (!confirmed) throw new StaffError('Choose an active appointment with a Calendar event.');
      message = 'Confirmed times refreshed from Calendar.';
      notify = false;
  }
  if (notify) booking.notification = 'Queued';
  booking.revision = randomUUID();
  return { message };
}
