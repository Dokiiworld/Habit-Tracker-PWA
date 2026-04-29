'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Habit } from '@/types/habit';
import { Session } from '@/types/auth';
import { getSession, saveSession, getHabits, saveHabits } from '@/lib/storage';
import { validateHabitName } from '@/lib/validators';
import { toggleHabitCompletion } from '@/lib/habits';
import HabitCard from '@/components/dashboard/HabitCard';
import HabitForm from '@/components/dashboard/HabitForm';

export default function DashboardPage() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [habits, setHabits] = useState<Habit[]>([]);
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    const currentSession = getSession();
    if (!currentSession) {
      router.push('/login');
      return;
    }
    setSession(currentSession);
    
    // Load only user's habits
    const allHabits = getHabits();
    setHabits(allHabits.filter(h => h.userId === currentSession.userId));
  }, [router]);

  const handleLogout = () => {
    saveSession(null);
    router.push('/login');
  };

  const handleSaveHabit = (data: { name: string; description: string; frequency: 'daily' }) => {
    const validation = validateHabitName(data.name);
    if (!validation.valid) {
      setFormError(validation.error);
      return;
    }

    const allHabits = getHabits();
    let newHabits = [...allHabits];

    if (editingHabit) {
      // Edit mode: updated habit must retain the same id, userId, createdAt, and completions
      newHabits = newHabits.map(h => 
        h.id === editingHabit.id 
          ? { ...h, name: validation.value, description: data.description }
          : h
      );
    } else {
      // Create mode
      const newHabit: Habit = {
        id: crypto.randomUUID(),
        userId: session!.userId,
        name: validation.value,
        description: data.description,
        frequency: 'daily',
        createdAt: new Date().toISOString(),
        completions: [],
      };
      newHabits.push(newHabit);
    }

    saveHabits(newHabits);
    setHabits(newHabits.filter(h => h.userId === session!.userId));
    setIsFormOpen(false);
    setEditingHabit(null);
    setFormError(null);
  };

  const handleDeleteHabit = (habitToDelete: Habit) => {
    const allHabits = getHabits();
    const newHabits = allHabits.filter(h => h.id !== habitToDelete.id);
    saveHabits(newHabits);
    setHabits(newHabits.filter(h => h.userId === session!.userId));
  };

  const handleToggleCompletion = (habitToComplete: Habit, date: string) => {
    const allHabits = getHabits();
    const newHabits = allHabits.map(h => 
      h.id === habitToComplete.id ? toggleHabitCompletion(h, date) : h
    );
    saveHabits(newHabits);
    setHabits(newHabits.filter(h => h.userId === session!.userId));
  };

  const todayStr = new Date().toISOString().split('T')[0];

  if (!session) return null; // Wait for redirect

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900" data-testid="dashboard-page">
      <header className="bg-white shadow-sm">
        <div className="max-w-4xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-xl font-bold text-gray-800">Habit Tracker</h1>
          <div className="flex items-center space-x-4">
            <span className="text-sm text-gray-600 hidden sm:inline">{session.email}</span>
            <button
              onClick={handleLogout}
              className="text-sm px-3 py-1 bg-gray-200 text-gray-700 rounded hover:bg-gray-300"
              data-testid="auth-logout-button"
            >
              Logout
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold">Your Habits</h2>
          {!isFormOpen && (
            <button
              onClick={() => setIsFormOpen(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 font-medium shadow-sm"
              data-testid="create-habit-button"
            >
              + New Habit
            </button>
          )}
        </div>

        {isFormOpen && (
          <div className="mb-8">
            <h3 className="text-lg font-medium mb-3">
              {editingHabit ? 'Edit Habit' : 'Create New Habit'}
            </h3>
            <HabitForm
              initialData={editingHabit || undefined}
              onSubmit={handleSaveHabit}
              onCancel={() => {
                setIsFormOpen(false);
                setEditingHabit(null);
                setFormError(null);
              }}
              error={formError}
            />
          </div>
        )}

        <div className="space-y-4">
          {habits.length === 0 ? (
            <div 
              className="text-center py-12 bg-white rounded-lg border border-dashed border-gray-300"
              data-testid="empty-state"
            >
              <p className="text-gray-500 mb-2">You don't have any habits yet.</p>
              <p className="text-sm text-gray-400">Click the button above to create one.</p>
            </div>
          ) : (
            habits.map(habit => (
              <HabitCard
                key={habit.id}
                habit={habit}
                today={todayStr}
                onToggleCompletion={handleToggleCompletion}
                onEdit={(h) => {
                  setEditingHabit(h);
                  setIsFormOpen(true);
                  setFormError(null);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                onDelete={handleDeleteHabit}
              />
            ))
          )}
        </div>
      </main>
    </div>
  );
}
