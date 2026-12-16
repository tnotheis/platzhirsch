import { database } from './db.ts';
import type { Person } from './identity.ts';
import { siteId } from './workplace.ts';

export function isBookingDate(value: unknown): value is string {
  if (typeof value !== 'string' || value.length !== 10 || !/^\d{4}-\d{2}-\d{2}$/.test(value) ||
      value.startsWith('0000-')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.valueOf()) && date.toISOString().slice(0, 10) === value;
}

type Desk = { code: string; location: string; booked: boolean };

export async function availability(person: Person, date: string) {
  if (!person || !isBookingDate(date)) throw new Error('Ungültige Verfügbarkeitsanfrage.');
  const { rows } = await database().query<Desk>(
    `SELECT d.code, d.location, r.desk_id IS NOT NULL AS booked
       FROM desks d LEFT JOIN reservations r ON r.desk_id = d.id AND r.booking_date = $2::date
      WHERE d.site_id = $1 ORDER BY d.code`,
    [siteId, date],
  );
  return rows;
}

export async function reserve(person: Person | null, code: unknown, date: unknown) {
  if (!person) return { status: 'unauthorized' } as const;
  if (!isBookingDate(date)) return { status: 'invalid-date' } as const;
  if (typeof code !== 'string' || !code.trim() || code.includes('\0')) {
    return { status: 'unknown-desk' } as const;
  }

  const { rows: [result] } = await database().query<{ known: boolean; saved: boolean }>(
    `WITH desk AS (
       SELECT id FROM desks WHERE site_id = $1 AND code = $2
     ), inserted AS (
       INSERT INTO reservations (desk_id, booking_date, person_id)
       SELECT id, $3::date, $4 FROM desk
       ON CONFLICT ON CONSTRAINT reservations_desk_day DO NOTHING
       RETURNING desk_id
     )
     SELECT EXISTS (SELECT FROM desk) AS known, EXISTS (SELECT FROM inserted) AS saved`,
    [siteId, code, date, person.id],
  );
  if (!result.known) return { status: 'unknown-desk' } as const;
  if (!result.saved) return { status: 'conflict' } as const;
  return { status: 'confirmed', code, date } as const;
}
