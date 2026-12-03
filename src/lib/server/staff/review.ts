import { createHmac } from 'node:crypto';
import { categories } from '$lib/catalog';
import type { StaffDiary } from '$lib/staff';

const serviceNames = new Map(
  categories.flatMap(category =>
    category.services.flatMap(service => [
      [service.name.toLowerCase(), service.name],
      [category.slug + '/' + service.slug, service.name]
    ])
  )
);
const publicStylists = new Set(['Joy', 'Osas']);

function timestamp(value: string) {
  const instant = Date.parse(value);
  return Number.isFinite(instant) ? new Date(instant).toISOString() : '';
}

export function forStaffReview(diary: StaffDiary, key: string): StaffDiary {
  const stylists = new Map<string, string>(
    diary.stylists.map((name, index) => [name, publicStylists.has(name) ? name : `Stylist ${index + 1}`])
  );
  return {
    bookings: diary.bookings.map(row => {
      const id = createHmac('sha256', key).update(row.id).digest('hex').slice(0, 24);
      return {
        id,
        revision: '',
        received: timestamp(row.received),
        customer: `Request ${id.slice(0, 8).toUpperCase()}`,
        email: '',
        service: serviceNames.get(row.service.trim().toLowerCase()) ?? 'Appointment request',
        preferred: '',
        details: '',
        kind: row.kind === 'change' || row.kind === 'complaint' ? row.kind : 'appointment',
        status: row.status,
        stylist: stylists.get(row.stylist) ?? '',
        start: timestamp(row.start),
        end: timestamp(row.end),
        proposedStart: '',
        proposedEnd: '',
        notification: '',
        hasEvent: false,
        retryable: false
      };
    }),
    stylists: [...stylists.values()],
    emailEnabled: false
  };
}
