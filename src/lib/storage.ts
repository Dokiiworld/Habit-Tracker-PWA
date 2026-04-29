import { User, Session } from '../types/auth';
import { Habit } from '../types/habit';

const USERS_KEY = 'habit-tracker-users';
const SESSION_KEY = 'habit-tracker-session';
const HABITS_KEY = 'habit-tracker-habits';

const isBrowser = typeof window !== 'undefined';

export function getUsers(): User[] {
  if (!isBrowser) return [];
  const data = localStorage.getItem(USERS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveUsers(users: User[]): void {
  if (!isBrowser) return;
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function getSession(): Session | null {
  if (!isBrowser) return null;
  const data = localStorage.getItem(SESSION_KEY);
  return data ? JSON.parse(data) : null;
}

export function saveSession(session: Session | null): void {
  if (!isBrowser) return;
  if (session) {
    localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

export function getHabits(): Habit[] {
  if (!isBrowser) return [];
  const data = localStorage.getItem(HABITS_KEY);
  return data ? JSON.parse(data) : [];
}

export function saveHabits(habits: Habit[]): void {
  if (!isBrowser) return;
  localStorage.setItem(HABITS_KEY, JSON.stringify(habits));
}
