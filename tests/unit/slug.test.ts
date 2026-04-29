import { describe, it, expect } from 'vitest';
import { getHabitSlug } from '../../src/lib/slug';

describe('getHabitSlug', () => {
  it('returns lowercase hyphenated slug for a basic habit name', () => {
    expect(getHabitSlug('Drink Water')).toBe('drink-water');
    expect(getHabitSlug('Read Books')).toBe('read-books');
  });

  it('trims outer spaces and collapses repeated internal spaces', () => {
    expect(getHabitSlug('  Exercise  Daily  ')).toBe('exercise-daily');
  });

  it('removes non alphanumeric characters except hyphens', () => {
    expect(getHabitSlug('Wake up @ 6:00 AM!')).toBe('wake-up-600-am');
    expect(getHabitSlug('Code-Review')).toBe('code-review');
  });
});
