import { database } from './db.ts';

export const siteId = 'berlin';

export async function workplace() {
  const { rows } = await database().query<{ name: string; time_zone: string }>(
    'SELECT name, time_zone FROM sites WHERE id = $1', [siteId],
  );
  if (!rows[0]) throw new Error('Standort fehlt im Arbeitsplatzbestand.');
  return rows[0];
}

export function localToday(timeZone: string, now = new Date()) {
  const parts = new Intl.DateTimeFormat('de-DE', {
    timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  }).formatToParts(now);
  return ['year', 'month', 'day'].map(type => parts.find(part => part.type === type)?.value).join('-');
}
