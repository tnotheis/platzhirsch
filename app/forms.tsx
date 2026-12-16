'use client';

import { useActionState, useId, useState } from 'react';
import type { Desk } from '../lib/booking';
import { changeReservation, login, type Feedback } from './actions';

function Message({ feedback }: { feedback: Feedback }) {
  return (
    <div role="status" aria-atomic="true">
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

export function DeskList({ date, desks, canCancel }: { date: string; desks: Desk[]; canCancel: boolean }) {
  return (
    <>
      <ul className="desks" aria-label="Schreibtische">
        {desks.map(desk => (
          <li key={desk.code} aria-label={desk.code}>
            <DeskRow date={date} desk={desk} canCancel={canCancel} />
          </li>
        ))}
      </ul>
      {desks.every(desk => desk.booked) && <p>Für dieses Datum ist kein Tisch frei. Wähle ein anderes Datum.</p>}
    </>
  );
}

function DeskRow({ date, desk, canCancel }: { date: string; desk: Desk; canCancel: boolean }) {
  const [feedback, action, pending] = useActionState(changeReservation, null);
  const ownBooking = desk.ownReservationId !== null;
  const actionLabel = ownBooking ? 'Stornieren' : 'Reservieren';

  return (
    <form action={action} className="desk">
      <input type="hidden" name="date" value={date} />
      <input type="hidden" name="desk" value={desk.code} />
      {desk.ownReservationId && canCancel &&
        <input type="hidden" name="reservation" value={desk.ownReservationId} />}
      <strong>{desk.code}</strong>
      <span className="location">{desk.location}</span>
      <span className={desk.booked ? 'booked' : 'free'}>
        {ownBooking ? 'Eigene Reservierung' : desk.booked ? 'Belegt' : 'Frei'}
      </span>
      <div className="desk-action">
        {desk.booked && !ownBooking ? <OccupiedDeskButton code={desk.code} /> :
          (!ownBooking || canCancel) && (
            <button type="submit" className={ownBooking ? 'secondary' : undefined}
              aria-label={`${actionLabel}: Tisch ${desk.code}`} disabled={pending}>
              {actionLabel}
            </button>
          )}
      </div>
      <Message feedback={feedback} />
    </form>
  );
}

function OccupiedDeskButton({ code }: { code: string }) {
  const tooltipId = useId();
  const [dismissed, setDismissed] = useState(false);

  return (
    <div className="tooltip-anchor" onMouseEnter={() => setDismissed(false)}>
      <button type="button" className="secondary" aria-disabled="true"
        aria-label={`Reservieren: Tisch ${code}`} aria-describedby={tooltipId}
        onFocus={() => setDismissed(false)}
        onKeyDown={event => {
          if (event.key === 'Escape') setDismissed(true);
        }}>
        Reservieren
      </button>
      <span id={tooltipId} role="tooltip" className="desk-tooltip" hidden={dismissed}>
        Dieser Platz ist bereits reserviert.
      </span>
    </div>
  );
}
