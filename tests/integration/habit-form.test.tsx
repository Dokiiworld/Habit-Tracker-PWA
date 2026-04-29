import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, within } from '@testing-library/react';
import DashboardPage from '../../src/app/dashboard/page';
import { saveSession, getHabits } from '../../src/lib/storage';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe('habit form', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    saveSession({ userId: 'user-1', email: 'test@example.com' });
    // Mock window.scrollTo
    window.scrollTo = vi.fn();
  });

  it('shows a validation error when habit name is empty', () => {
    render(<DashboardPage />);
    
    // Open form
    fireEvent.click(screen.getByTestId('create-habit-button'));
    
    // Submit empty form (bypassing HTML5 validation if any)
    const input = screen.getByTestId('habit-name-input');
    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByText('Habit name is required')).toBeInTheDocument();
  });

  it('creates a new habit and renders it in the list', () => {
    render(<DashboardPage />);
    
    fireEvent.click(screen.getByTestId('create-habit-button'));
    
    fireEvent.change(screen.getByTestId('habit-name-input'), { target: { value: 'Drink Water' } });
    fireEvent.change(screen.getByTestId('habit-description-input'), { target: { value: '2 liters daily' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByTestId('habit-card-drink-water')).toBeInTheDocument();
    expect(screen.getByText('Drink Water')).toBeInTheDocument();
    expect(screen.getByText('2 liters daily')).toBeInTheDocument();
  });

  it('edits an existing habit and preserves immutable fields', () => {
    render(<DashboardPage />);
    
    // Create habit
    fireEvent.click(screen.getByTestId('create-habit-button'));
    fireEvent.change(screen.getByTestId('habit-name-input'), { target: { value: 'Read Books' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    const initialHabit = getHabits()[0];

    // Edit habit
    fireEvent.click(screen.getByTestId('habit-edit-read-books'));
    fireEvent.change(screen.getByTestId('habit-name-input'), { target: { value: 'Read Novels' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByTestId('habit-card-read-novels')).toBeInTheDocument();
    
    const updatedHabit = getHabits()[0];
    expect(updatedHabit.id).toBe(initialHabit.id);
    expect(updatedHabit.userId).toBe(initialHabit.userId);
    expect(updatedHabit.createdAt).toBe(initialHabit.createdAt);
  });

  it('deletes a habit only after explicit confirmation', () => {
    render(<DashboardPage />);
    
    // Create habit
    fireEvent.click(screen.getByTestId('create-habit-button'));
    fireEvent.change(screen.getByTestId('habit-name-input'), { target: { value: 'Exercise' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    expect(screen.getByTestId('habit-card-exercise')).toBeInTheDocument();

    // Click delete
    fireEvent.click(screen.getByTestId('habit-delete-exercise'));
    // Habit still there
    expect(screen.getByTestId('habit-card-exercise')).toBeInTheDocument();
    
    // Click confirm
    fireEvent.click(screen.getByTestId('confirm-delete-button'));
    // Habit removed
    expect(screen.queryByTestId('habit-card-exercise')).not.toBeInTheDocument();
  });

  it('toggles completion and updates the streak display', () => {
    render(<DashboardPage />);
    
    // Create habit
    fireEvent.click(screen.getByTestId('create-habit-button'));
    fireEvent.change(screen.getByTestId('habit-name-input'), { target: { value: 'Code' } });
    fireEvent.click(screen.getByTestId('habit-save-button'));

    const streakElement = screen.getByTestId('habit-streak-code');
    const streakValue = within(streakElement).getAllByText(/0|Streak/i).find(el => el.textContent === '0');
    expect(streakValue).toBeInTheDocument();

    // Complete habit
    fireEvent.click(screen.getByTestId('habit-complete-code'));
    
    const updatedStreakValue = within(streakElement).getAllByText(/1|Streak/i).find(el => el.textContent === '1');
    expect(updatedStreakValue).toBeInTheDocument();
  });
});
