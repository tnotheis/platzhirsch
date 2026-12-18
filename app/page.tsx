import { cookies } from 'next/headers';
import Image from 'next/image';
import { availability, isBookingDate } from '../lib/booking';
import { identify, sessionCookie, testAccountsEnabled } from '../lib/identity';
import { localToday, workplace } from '../lib/workplace';
import { logout } from './actions';
import { DeskList, LoginForm } from './forms';

function PageHeader({ siteName }: { siteName?: string }) {
  return (
    <header className="page-header">
      <div className="brand">
        <Image src="/platzhirsch.svg" alt="" width={40} height={40} />
        <div>
          <div className="brand-name">Platzhirsch</div>
          {siteName !== undefined && <div className="brand-site">{siteName}</div>}
        </div>
      </div>
      {siteName !== undefined &&
        <form action={logout}><button className="secondary">Abmelden</button></form>}
    </header>
  );
}

export default async function Page({ searchParams }: {
  searchParams: Promise<{ date?: string | string[] }>;
}) {
  const person = identify((await cookies()).get(sessionCookie)?.value);
  if (!person) {
    return (
      <main>
        <PageHeader />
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
      <PageHeader siteName={site.name} />
      <h1>Schreibtisch buchen</h1>
      <form method="get" className="date-filter">
        <label htmlFor="date">Bürotag</label>
        <input id="date" type="date" name="date" defaultValue={date} max="9999-12-31" required />
        <button className="secondary">Verfügbarkeit anzeigen</button>
      </form>
      {requested !== undefined && !isBookingDate(requested) &&
        <p role="alert" className="notice error">Ungültiges Datum. Du siehst die Verfügbarkeit für heute.</p>}
      <DeskList key={date} date={date} desks={desks} canCancel={date >= today} />
    </main>
  );
}
