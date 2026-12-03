export const staffStatuses = ['Pending', 'Confirmed', 'Declined', 'Cancelled', 'Needs review', 'Resolved'] as const;

export type BookingStatus = (typeof staffStatuses)[number];
export type StaffAction = 'confirm' | 'offer' | 'decline' | 'cancel' | 'refresh' | 'resolve';

export type StaffBooking = {
  id: string;
  revision: string;
  received: string;
  customer: string;
  email: string;
  service: string;
  preferred: string;
  details: string;
  kind: 'appointment' | 'change' | 'complaint';
  status: BookingStatus;
  stylist: string;
  start: string;
  end: string;
  proposedStart: string;
  proposedEnd: string;
  notification: string;
  hasEvent: boolean;
  retryable: boolean;
};

export function staffServiceLabel(row: StaffBooking) {
  if (row.kind === 'complaint') return 'Visit report';
  return row.kind === 'change' ? 'Change or cancellation' : row.service;
}

export type StaffDiary = {
  bookings: StaffBooking[];
  stylists: string[];
  emailEnabled: boolean;
};

export type StaffPageData = {
  mode: 'google' | 'demo' | 'review' | 'unavailable';
  today: string;
  signinError: string;
  staff: { email: string; demo: boolean } | null;
  diary: StaffDiary | null;
  error: string;
};

export type StaffPageFeedback = { id?: string; message?: string; updated?: boolean; deliveryIssue?: boolean };

export type StaffCommand = {
  action: StaffAction;
  id: string;
  revision: string;
  stylist: string;
  start: string;
  end: string;
  note: string;
};

const lagosDisplay = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Africa/Lagos',
  dateStyle: 'medium',
  timeStyle: 'short'
});

export function staffDateTime(date: string) {
  return date ? lagosDisplay.format(new Date(date)) : '';
}

export function staffDateInput(date: string) {
  return date ? new Date(Date.parse(date) + 3_600_000).toISOString().slice(0, 16) : '';
}

export function parseStaffDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return '';
  const instant = Date.parse(value + ':00+01:00');
  if (!Number.isFinite(instant)) return '';
  const date = new Date(instant).toISOString();
  return staffDateInput(date) === value ? date : '';
}
