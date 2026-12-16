'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { revalidatePath } from 'next/cache';
import { cancelReservation, reserve } from '../lib/booking';
import { identify, sessionCookie, sessionLifetime, signIn } from '../lib/identity';

export type Feedback = { message: string; error: boolean } | null;

export async function login(_: Feedback, data: FormData): Promise<Feedback> {
  const token = signIn(data.get('account'), data.get('password'));
  if (!token) return { message: 'Anmeldung fehlgeschlagen. Prüfe Konto und Passwort.', error: true };
  (await cookies()).set(sessionCookie, token, {
    httpOnly: true, sameSite: 'lax', path: '/', maxAge: sessionLifetime,
  });
  redirect('/');
}

export async function logout() {
  (await cookies()).delete(sessionCookie);
  redirect('/');
}

export async function changeReservation(_: Feedback, data: FormData): Promise<Feedback> {
  return data.has('reservation') ? cancelBooking(data) : book(data);
}

async function book(data: FormData): Promise<Feedback> {
  const person = identify((await cookies()).get(sessionCookie)?.value);
  try {
    const result = await reserve(person, data.get('desk'), data.get('date'));
    switch (result.status) {
      case 'confirmed':
        revalidatePath('/');
        return { message: `Tisch ${result.code} ist für den ${formatDate(result.date)} reserviert.`, error: false };
      case 'conflict':
        revalidatePath('/');
        return { message: 'Dieser Tisch ist inzwischen vergeben. Wähle einen freien Tisch.', error: true };
      case 'unauthorized':
        return { message: 'Deine Sitzung ist nicht berechtigt. Melde dich erneut an.', error: true };
      case 'unknown-desk':
        return { message: 'Dieser Tisch ist nicht bekannt. Wähle einen Tisch aus der Liste.', error: true };
      case 'invalid-date':
        return { message: 'Wähle ein gültiges Kalenderdatum.', error: true };
    }
  } catch (error) {
    console.error('Reservierung konnte nicht bestätigt werden.', error);
    return { message: 'Reservierung konnte nicht bestätigt werden. Prüfe die Verfügbarkeit erneut.', error: true };
  }
}

async function cancelBooking(data: FormData): Promise<Feedback> {
  const person = identify((await cookies()).get(sessionCookie)?.value);
  try {
    const result = await cancelReservation(person, data.get('reservation'));
    switch (result.status) {
      case 'cancelled':
        revalidatePath('/');
        return { message: `Die Reservierung für Tisch ${result.code} am ${formatDate(result.date)} wurde storniert.`, error: false };
      case 'unavailable':
        revalidatePath('/');
        return { message: 'Diese Reservierung kann nicht mehr storniert werden.', error: true };
      case 'unauthorized':
        return { message: 'Deine Sitzung ist nicht berechtigt. Melde dich erneut an.', error: true };
    }
  } catch (error) {
    console.error('Reservierung konnte nicht storniert werden.', error);
    return { message: 'Reservierung konnte nicht storniert werden. Prüfe die Verfügbarkeit erneut.', error: true };
  }
}

function formatDate(date: string) {
  return date.split('-').reverse().join('.');
}
