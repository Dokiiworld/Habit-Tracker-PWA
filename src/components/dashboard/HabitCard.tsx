import { useState } from 'react';
import { Habit } from '../../types/habit';
import { getHabitSlug } from '../../lib/slug';
import { calculateCurrentStreak } from '../../lib/streaks';

type HabitCardProps = {
  habit: Habit;
  today: string;
  onToggleCompletion: (habit: Habit, date: string) => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
};

export default function HabitCard({ habit, today, onToggleCompletion, onEdit, onDelete }: HabitCardProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const slug = getHabitSlug(habit.name);
  const streak = calculateCurrentStreak(habit.completions, today);
  const isCompletedToday = habit.completions.includes(today);

  return (
    <div 
      className={`p-4 rounded-lg border ${isCompletedToday ? 'bg-green-50 border-green-200' : 'bg-white border-gray-200'} shadow-sm transition-colors`}
      data-testid={`habit-card-${slug}`}
    >
      <div className="flex justify-between items-start mb-2">
        <div>
          <h3 className={`text-lg font-bold ${isCompletedToday ? 'text-green-800' : 'text-gray-800'}`}>
            {habit.name}
          </h3>
          {habit.description && (
            <p className={`text-sm mt-1 ${isCompletedToday ? 'text-green-700' : 'text-gray-500'}`}>
              {habit.description}
            </p>
          )}
        </div>
        <div className="flex items-center space-x-2">
          <div 
            className={`flex flex-col items-center justify-center px-3 py-1 rounded bg-orange-100 text-orange-800 font-bold`}
            data-testid={`habit-streak-${slug}`}
            title="Current Streak"
          >
            <span className="text-xs uppercase tracking-wider text-orange-600">Streak</span>
            <span className="text-lg">{streak}</span>
          </div>
        </div>
      </div>
      
      <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
        <label className="flex items-center cursor-pointer space-x-2">
          <input
            type="checkbox"
            checked={isCompletedToday}
            onChange={() => onToggleCompletion(habit, today)}
            className="w-5 h-5 rounded border-gray-300 text-green-600 focus:ring-green-500"
            data-testid={`habit-complete-${slug}`}
          />
          <span className={`font-medium ${isCompletedToday ? 'text-green-700' : 'text-gray-700'}`}>
            {isCompletedToday ? 'Completed' : 'Mark Complete'}
          </span>
        </label>
        
        <div className="flex space-x-2">
          {!showDeleteConfirm ? (
            <>
              <button
                onClick={() => onEdit(habit)}
                className="text-sm px-3 py-1 border border-blue-200 text-blue-700 rounded hover:bg-blue-50"
                data-testid={`habit-edit-${slug}`}
              >
                Edit
              </button>
              <button
                onClick={() => setShowDeleteConfirm(true)}
                className="text-sm px-3 py-1 border border-red-200 text-red-700 rounded hover:bg-red-50"
                data-testid={`habit-delete-${slug}`}
              >
                Delete
              </button>
            </>
          ) : (
            <div className="flex items-center space-x-2">
              <span className="text-sm text-red-600 font-medium">Are you sure?</span>
              <button
                onClick={() => onDelete(habit)}
                className="text-sm px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700"
                data-testid="confirm-delete-button"
              >
                Confirm
              </button>
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="text-sm px-3 py-1 border border-gray-300 text-gray-700 rounded hover:bg-gray-50"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
