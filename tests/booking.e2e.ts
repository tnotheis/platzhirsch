import { expect, test, type Page } from '@playwright/test';
import { database } from '../lib/db';
import { localToday, workplace } from '../lib/workplace';

const conflictDate = '2041-06-02';
let today: string;
const db = database();

test.beforeAll(async () => {
  today = localToday((await workplace()).time_zone);
  await cleanReservations();
});

test.afterAll(async () => {
  try {
    await cleanReservations();
  } finally {
    await db.end();
  }
});

async function cleanReservations() {
  await db.query(
    `DELETE FROM reservations
     WHERE (booking_date = $1 OR booking_date = $2) AND person_id IN ('test-anna', 'test-ben')`,
    [today, conflictDate],
  );
}

async function logIn(page: Page, account: 'anna' | 'ben') {
  await page.goto('/');
  await page.getByLabel('Konto').fill('test-' + account);
  await page.getByLabel('Passwort').fill(account + '-test');
  await page.getByRole('button', { name: 'Anmelden' }).click();
  await expect(page.getByLabel('Bürotag')).toBeVisible();
}

async function chooseDate(page: Page, date: string) {
  await page.getByLabel('Bürotag').fill(date);
  await page.getByRole('button', { name: 'Verfügbarkeit anzeigen' }).click();
  await expect(page).toHaveURL(new RegExp(`date=${date}$`));
}

test('confirms one booking and refreshes the other session after a stale selection', async ({ browser, page }) => {
  const other = await browser.newContext();
  try {
    const second = await other.newPage();
    await Promise.all([logIn(page, 'anna'), logIn(second, 'ben')]);
    await Promise.all([chooseDate(page, conflictDate), chooseDate(second, conflictDate)]);
    const firstDesk = page.getByRole('radio', { name: /B-01/ });
    const secondDesk = second.getByRole('radio', { name: /B-01/ });
    await firstDesk.check();
    await secondDesk.check();

    await page.getByRole('button', { name: 'Schreibtisch reservieren' }).click();
    await expect(page.getByRole('status', { name: 'Buchungsrückmeldung' })).toContainText('Tisch B-01 ist für den 02.06.2041 reserviert.');
    await expect(page.getByRole('radio', { name: /B-01.*Eigene Reservierung/ })).toBeDisabled();

    await second.getByRole('button', { name: 'Schreibtisch reservieren' }).click();
    await expect(second.getByRole('status', { name: 'Buchungsrückmeldung' })).toContainText('Dieser Tisch ist inzwischen vergeben.');
    await expect(second.getByRole('radio', { name: /B-01.*Belegt/ })).toBeDisabled();
    await expect(second.getByRole('radio', { name: /B-02.*Frei/ })).toBeEnabled();
    await expect(second.getByRole('button', { name: /stornieren/i })).toHaveCount(0);
  } finally {
    await other.close();
  }
});

test('books and cancels from a narrow viewport using only the keyboard', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.goto('/');
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Konto')).toBeFocused();
  await page.keyboard.type('test-ben');
  await page.keyboard.press('Tab');
  await page.keyboard.type('ben-test');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Anmelden' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByLabel('Bürotag')).toHaveValue(today);
  // Start the tab sequence at the top after the login navigation.
  await page.reload();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Abmelden' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('Bürotag')).toBeFocused();
  const show = page.getByRole('button', { name: 'Verfügbarkeit anzeigen' });
  for (let i = 0; i < 6 && !(await show.evaluate(button => button.matches(':focus'))); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(show).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`date=${today}$`));
  await page.reload();
  const desk = page.getByRole('radio', { name: /B-01/ });
  for (let i = 0; i < 10 && !(await desk.evaluate(input => input.matches(':focus'))); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(desk).toBeFocused();
  await page.keyboard.press('Space');
  await expect(desk).toBeChecked();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: 'Schreibtisch reservieren' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('status', { name: 'Buchungsrückmeldung' })).toContainText('Tisch B-01');
  await expect(page.getByRole('status', { name: 'Buchungsrückmeldung' })).toContainText('reserviert.');
  const cancel = page.getByRole('button', { name: 'Reservierung für Tisch B-01 stornieren' });
  await expect(cancel).toBeVisible();
  expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(360);
  await page.keyboard.press('Tab');
  await expect(cancel).toBeFocused();
  await page.keyboard.press('Enter');
  const formattedDate = today.split('-').reverse().join('.');
  await expect(page.getByRole('status', { name: 'Stornorückmeldung' }))
    .toContainText(`Die Reservierung für Tisch B-01 am ${formattedDate} wurde storniert.`);
  await expect(page).toHaveURL(new RegExp(`date=${today}$`));
  await expect(page.getByRole('radio', { name: /B-01.*Frei/ })).toBeEnabled();
  await expect(cancel).toHaveCount(0);
});
