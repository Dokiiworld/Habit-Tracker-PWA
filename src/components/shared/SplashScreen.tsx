export default function SplashScreen() {
  return (
    <div 
      className="fixed inset-0 bg-blue-600 flex items-center justify-center text-white"
      data-testid="splash-screen"
    >
      <h1 className="text-4xl font-bold tracking-tight">Habit Tracker</h1>
    </div>
  );
}
