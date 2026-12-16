import { expect, test, type Locator, type Page } from '@playwright/test';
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

async function tabTo(page: Page, target: Locator) {
  for (let i = 0; i < 10 && !(await target.evaluate(element => element.matches(':focus'))); i++) {
    await page.keyboard.press('Tab');
  }
  await expect(target).toBeFocused();
}

function deskRow(page: Page, code: string) {
  return page.getByRole('listitem', { name: code, exact: true });
}

test('rejects a stale booking and explains the disabled row action in the other session', async ({ browser, page }) => {
  const other = await browser.newContext();
  try {
    const second = await other.newPage();
    await Promise.all([logIn(page, 'anna'), logIn(second, 'ben')]);
    await Promise.all([chooseDate(page, conflictDate), chooseDate(second, conflictDate)]);
    const firstDesk = deskRow(page, 'B-01');
    const secondDesk = deskRow(second, 'B-01');
    const secondReserve = secondDesk.getByRole('button', { name: /Reservieren/ });
    await expect(secondReserve).toBeEnabled();

    await firstDesk.getByRole('button', { name: /Reservieren/ }).click();
    await expect(firstDesk.getByRole('status')).toContainText('Tisch B-01 ist für den 02.06.2041 reserviert.');
    await expect(firstDesk.getByRole('button', { name: /Stornieren/ })).toBeVisible();

    await secondReserve.click();
    await expect(secondDesk.getByRole('status')).toContainText('Dieser Tisch ist inzwischen vergeben.');
    await expect(secondReserve).toBeVisible();
    await expect(secondReserve).toBeDisabled();
    await expect(deskRow(second, 'B-02').getByRole('button', { name: /Reservieren/ })).toBeEnabled();
    await expect(secondDesk.getByRole('button', { name: /Stornieren/ })).toHaveCount(0);

    const tooltip = secondDesk.getByRole('tooltip');
    await secondReserve.hover();
    await expect(tooltip).toBeVisible();
    await expect(tooltip).toHaveText('Dieser Platz ist bereits reserviert.');
    await second.getByRole('heading', { level: 1 }).hover();
    await expect(tooltip).toBeHidden();

    await second.reload();
    await tabTo(second, secondReserve);
    await expect(tooltip).toBeVisible();
    await expect(secondReserve).toHaveAccessibleDescription('Dieser Platz ist bereits reserviert.');
    await second.keyboard.press('Enter');
    await expect(secondDesk.getByRole('status')).toBeEmpty();
    await second.keyboard.press('Escape');
    await expect(tooltip).toBeHidden();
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
  await tabTo(page, show);
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(new RegExp(`date=${today}$`));
  await page.reload();

  const desk = deskRow(page, 'B-01');
  const reserve = desk.getByRole('button', { name: /Reservieren/ });
  await tabTo(page, reserve);
  await page.keyboard.press('Enter');
  const formattedDate = today.split('-').reverse().join('.');
  await expect(desk.getByRole('status')).toContainText(`Tisch B-01 ist für den ${formattedDate} reserviert.`);

  const cancel = desk.getByRole('button', { name: /Stornieren/ });
  await expect(cancel).toBeVisible();
  expect(await page.locator('body').evaluate(body => body.scrollWidth)).toBeLessThanOrEqual(360);
  await tabTo(page, cancel);
  await page.keyboard.press('Enter');
  await expect(desk.getByRole('status'))
    .toContainText(`Die Reservierung für Tisch B-01 am ${formattedDate} wurde storniert.`);
  await expect(page).toHaveURL(new RegExp(`date=${today}$`));
  await expect(reserve).toBeEnabled();
  await expect(cancel).toHaveCount(0);
});
