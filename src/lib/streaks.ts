export function calculateCurrentStreak(completions: string[], today?: string): number {
  if (!completions || completions.length === 0) return 0;

  // Use today's date if not provided
  const targetDate = today || new Date().toISOString().split('T')[0];
  
  // Remove duplicates and sort descending
  const uniqueDates = Array.from(new Set(completions)).sort((a, b) => (a < b ? 1 : -1));
  
  if (!uniqueDates.includes(targetDate)) {
    return 0;
  }

  let streak = 0;
  let currentDate = new Date(targetDate);
  
  while (true) {
    const dateString = currentDate.toISOString().split('T')[0];
    if (uniqueDates.includes(dateString)) {
      streak++;
      currentDate.setDate(currentDate.getDate() - 1);
    } else {
      break;
    }
  }
  
  return streak;
}
