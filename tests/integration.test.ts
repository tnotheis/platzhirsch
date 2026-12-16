import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { after, test } from 'node:test';
import { availability, cancelReservation, reserve } from '../lib/booking.ts';
import { database } from '../lib/db.ts';
import { identify, signIn } from '../lib/identity.ts';
import { localToday } from '../lib/workplace.ts';

Object.assign(process.env, {
  NODE_ENV: 'test',
  OFFICE_TEST_ACCOUNTS: '1',
  OFFICE_SESSION_SECRET: randomUUID(),
  OFFICE_ANNA_PASSWORD: 'anna-test',
  OFFICE_BEN_PASSWORD: 'ben-test',
});

const annaToken = signIn('test-anna', 'anna-test');
const benToken = signIn('test-ben', 'ben-test');
assert.ok(annaToken && benToken);
const anna = identify(annaToken);
const ben = identify(benToken);
assert.ok(anna && ben);
assert.notEqual(anna.id, ben.id);

const date = '2040-03-25';
const nextDay = '2040-03-26';
const raceDate = '2040-03-24';
const db = database();
after(async () => {
  try {
    await db.query('DELETE FROM reservations WHERE booking_date IN ($1, $2)', [date, raceDate]);
  } finally {
    await db.end();
  }
});

test('rejects unavailable test identities and unauthorized writes', async () => {
  const before = await db.query('SELECT count(*) FROM reservations WHERE booking_date = $1', [date]);
  assert.equal(identify(annaToken + 'x'), null);
  assert.equal(signIn('test-anna', 'ben-test'), null);
  assert.equal((await reserve(identify(undefined), 'B-01', date)).status, 'unauthorized');
  try {
    Object.assign(process.env, { NODE_ENV: 'production' });
    assert.equal(signIn('test-anna', 'anna-test'), null);
    assert.equal(identify(annaToken), null);
    assert.equal((await reserve(identify(annaToken), 'B-01', date)).status, 'unauthorized');
    Object.assign(process.env, { NODE_ENV: 'development' });
    process.env.OFFICE_TEST_ACCOUNTS = '0';
    assert.equal(identify(annaToken), null);
  } finally {
    Object.assign(process.env, { NODE_ENV: 'test' });
    process.env.OFFICE_TEST_ACCOUNTS = '1';
  }
  assert.deepEqual((await db.query('SELECT count(*) FROM reservations WHERE booking_date = $1', [date])).rows, before.rows);
});

test('stores one concurrent booking, without exposing identity or affecting another day', async () => {
  assert.equal(localToday('Europe/Berlin', new Date('2040-03-25T22:30:00Z')), nextDay);
  assert.equal((await availability(anna, date)).find(desk => desk.code === 'B-01')?.booked, false);

  const results = await Promise.all([reserve(anna, 'B-01', date), reserve(ben, 'B-01', date)]);
  assert.deepEqual(results.map(result => result.status).sort(), ['confirmed', 'conflict']);
  const confirmed = results.find(result => result.status === 'confirmed');
  assert.deepEqual(confirmed, { status: 'confirmed', code: 'B-01', date });
  assert.equal((await reserve(anna, 'B-02', '2040-02-30')).status, 'invalid-date');
  assert.equal((await reserve(anna, 'unknown', date)).status, 'unknown-desk');
  const stored = await db.query('SELECT person_id FROM reservations WHERE booking_date = $1', [date]);
  assert.deepEqual(stored.rows, [{ person_id: results[0].status === 'confirmed' ? anna.id : ben.id }]);

  const [owner, other] = results[0].status === 'confirmed' ? [anna, ben] : [ben, anna];
  assert.ok((await availability(owner, date)).find(desk => desk.code === 'B-01')?.ownReservationId);
  const desk = (await availability(other, date)).find(desk => desk.code === 'B-01');
  assert.deepEqual(desk, {
    code: 'B-01', location: '1. OG, am Fenster', booked: true, ownReservationId: null,
  });
  assert.equal((await availability(ben, nextDay)).find(desk => desk.code === 'B-01')?.booked, false);
});

test('cancels only the original reservation, for its owner and through local midnight', async () => {
  const beforeMidnight = new Date('2040-03-25T21:59:59.999Z');
  const atMidnight = new Date('2040-03-25T22:00:00Z');
  assert.equal((await reserve(anna, 'B-02', date)).status, 'confirmed');
  const { rows: [original] } = await db.query(
    `SELECT r.id FROM reservations r JOIN desks d ON d.id = r.desk_id
      WHERE d.code = $1 AND r.booking_date = $2`,
    ['B-02', date],
  );
  assert.equal((await cancelReservation(identify(undefined), original.id, beforeMidnight)).status, 'unauthorized');
  assert.equal((await cancelReservation(ben, original.id, beforeMidnight)).status, 'unavailable');
  assert.equal((await cancelReservation(anna, original.id, atMidnight)).status, 'unavailable');
  assert.deepEqual(await cancelReservation(anna, original.id, beforeMidnight), {
    status: 'cancelled', code: 'B-02', date,
  });
  assert.equal((await availability(ben, date)).find(desk => desk.code === 'B-02')?.booked, false);
  assert.equal((await cancelReservation(anna, original.id, beforeMidnight)).status, 'unavailable');
  assert.equal((await reserve(anna, 'B-02', date)).status, 'confirmed');
  assert.equal((await cancelReservation(anna, original.id, beforeMidnight)).status, 'unavailable');
  assert.equal((await availability(anna, date)).find(desk => desk.code === 'B-02')?.booked, true);
});

test('allows exactly one concurrent rebooking after cancellation', async () => {
  assert.equal((await reserve(anna, 'B-02', raceDate)).status, 'confirmed');
  const desk = (await availability(anna, raceDate)).find(desk => desk.code === 'B-02');
  assert.ok(desk?.ownReservationId);
  const result = await cancelReservation(anna, desk.ownReservationId, new Date('2040-03-24T11:00:00Z'));
  assert.equal(result.status, 'cancelled');
  const results = await Promise.all([reserve(anna, 'B-02', raceDate), reserve(ben, 'B-02', raceDate)]);
  assert.deepEqual(results.map(result => result.status).sort(), ['confirmed', 'conflict']);
  const { rows } = await db.query(
    `SELECT r.id FROM reservations r JOIN desks d ON d.id = r.desk_id
      WHERE d.code = $1 AND r.booking_date = $2`,
    ['B-02', raceDate],
  );
  assert.equal(rows.length, 1);
  assert.notEqual(rows[0].id, desk.ownReservationId);
});
