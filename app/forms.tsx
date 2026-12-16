'use client';

import { useActionState } from 'react';
import type { Desk } from '../lib/booking';
import { book, cancelBooking, login, type Feedback } from './actions';

function Message({ feedback, label }: { feedback: Feedback; label?: string }) {
  return (
    <div role="status" aria-label={label} aria-atomic="true">
      {feedback && <p className={feedback.error ? 'notice error' : 'notice'}>{feedback.message}</p>}
    </div>
  );
}

export function LoginForm() {
  const [feedback, action, pending] = useActionState(login, null);
  return (
    <form action={action} className="login">
      <label>Konto<input name="account" autoComplete="username" required /></label>
      <label>Passwort<input name="password" type="password" autoComplete="current-password" required /></label>
      <button disabled={pending}>Anmelden</button>
      <Message feedback={feedback} />
    </form>
  );
}

export function DeskForm({ date, desks }: {
  date: string;
  desks: Desk[];
}) {
  const [feedback, action, pending] = useActionState(book, null);
  const hasFreeDesk = desks.some(desk => !desk.booked);
  return (
    <form action={action} className="booking">
      <input type="hidden" name="date" value={date} />
      <Message feedback={feedback} label="Buchungsrückmeldung" />
      <fieldset disabled={pending}>
        <legend>Schreibtisch wählen</legend>
        {desks.map(desk => (
          <label className="desk" key={desk.code}>
            <input type="radio" name="desk" value={desk.code} disabled={desk.booked} required />
            <strong>{desk.code}</strong>
            <span className="location">{desk.location}</span>
            <span className={desk.booked ? 'booked' : 'free'}>{desk.ownReservationId ? 'Eigene Reservierung' : desk.booked ? 'Belegt' : 'Frei'}</span>
          </label>
        ))}
      </fieldset>
      {!hasFreeDesk && <p>Für dieses Datum ist kein Tisch frei. Wähle ein anderes Datum.</p>}
      <button disabled={pending || !hasFreeDesk}>{pending ? 'Wird reserviert …' : 'Schreibtisch reservieren'}</button>
    </form>
  );
}

export function CancellationForm({ desks, canCancel }: { desks: Desk[]; canCancel: boolean }) {
  const [feedback, action, pending] = useActionState(cancelBooking, null);
  const ownDesks = canCancel ? desks.filter(desk => desk.ownReservationId) : [];
  return (
    <form action={action}>
      <Message feedback={feedback} label="Stornorückmeldung" />
      {ownDesks.length > 0 && (
        <fieldset className="cancellations" disabled={pending}>
          <legend>Eigene Reservierungen stornieren</legend>
          {ownDesks.map(desk => (
            <button className="secondary" key={desk.ownReservationId} name="reservation"
              value={desk.ownReservationId ?? undefined}>
              Reservierung für Tisch {desk.code} stornieren
            </button>
          ))}
        </fieldset>
      )}
    </form>
  );
}
