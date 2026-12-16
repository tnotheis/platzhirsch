import { cookies } from 'next/headers';
import { availability, isBookingDate } from '../lib/booking';
import { identify, sessionCookie, testAccountsEnabled } from '../lib/identity';
import { localToday, workplace } from '../lib/workplace';
import { logout } from './actions';
import { CancellationForm, DeskForm, LoginForm } from './forms';

export default async function Page({ searchParams }: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const person = identify((await cookies()).get(sessionCookie)?.value);
  if (!person) {
    return (
      <main>
        <h1>Schreibtisch buchen</h1>
        {testAccountsEnabled() ? <LoginForm /> : <p>Die Buchung ist noch nicht freigeschaltet.</p>}
      </main>
    );
  }

  const site = await workplace();
  const today = localToday(site.time_zone);
  const requested = (await searchParams).date;
  const date = isBookingDate(requested) ? requested : today;
  const desks = await availability(person, date);
  return (
    <main>
      <header>
        <p>{site.name}</p>
        <form action={logout}><button className="secondary">Abmelden</button></form>
      </header>
      <h1>Schreibtisch buchen</h1>
      <form method="get" className="date-filter">
        <label htmlFor="date">Bürotag</label>
        <input id="date" type="date" name="date" defaultValue={date} max="9999-12-31" required />
        <button className="secondary">Verfügbarkeit anzeigen</button>
      </form>
      {requested !== undefined && !isBookingDate(requested) &&
        <p role="alert" className="notice error">Ungültiges Datum. Du siehst die Verfügbarkeit für heute.</p>}
      <DeskForm key={date} date={date} desks={desks} />
      <CancellationForm key={`cancel-${date}`} desks={desks} canCancel={date >= today} />
    </main>
  );
}
