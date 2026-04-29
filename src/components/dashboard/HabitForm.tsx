import { FormEvent, useState } from 'react';
import { Habit } from '../../types/habit';

type HabitFormProps = {
  initialData?: Partial<Habit>;
  onSubmit: (data: { name: string; description: string; frequency: 'daily' }) => void;
  onCancel?: () => void;
  error?: string | null;
};

export default function HabitForm({ initialData, onSubmit, onCancel, error }: HabitFormProps) {
  const [name, setName] = useState(initialData?.name || '');
  const [description, setDescription] = useState(initialData?.description || '');
  const frequency = 'daily'; // Only daily is required for this stage

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit({ name, description, frequency });
  };

  return (
    <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200">
      <form onSubmit={handleSubmit} data-testid="habit-form" className="space-y-4">
        {error && (
          <div className="p-2 bg-red-100 text-red-700 rounded text-sm">
            {error}
          </div>
        )}
        
        <div>
          <label htmlFor="habit-name" className="block text-sm font-medium text-gray-700 mb-1">
            Habit Name
          </label>
          <input
            id="habit-name"
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            data-testid="habit-name-input"
            maxLength={60}
          />
        </div>
        
        <div>
          <label htmlFor="habit-description" className="block text-sm font-medium text-gray-700 mb-1">
            Description (Optional)
          </label>
          <textarea
            id="habit-description"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 text-black"
            data-testid="habit-description-input"
            rows={2}
          />
        </div>
        
        <div>
          <label htmlFor="habit-frequency" className="block text-sm font-medium text-gray-700 mb-1">
            Frequency
          </label>
          <select
            id="habit-frequency"
            value={frequency}
            disabled
            className="w-full px-3 py-2 border border-gray-300 rounded bg-gray-50 text-gray-500"
            data-testid="habit-frequency-select"
          >
            <option value="daily">Daily</option>
          </select>
        </div>
        
        <div className="flex justify-end space-x-2 pt-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-gray-300 rounded text-gray-700 hover:bg-gray-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
            data-testid="habit-save-button"
          >
            Save Habit
          </button>
        </div>
      </form>
    </div>
  );
}
