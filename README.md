# Habit Tracker PWA - Stage 3

## Project Overview
This is a mobile-first Progressive Web App (PWA) built for tracking daily habits. It allows users to sign up, log in, create, edit, delete, and complete daily habits. It calculates and displays current streaks, and uses deterministic local storage for persistence.

## Setup Instructions
1. Ensure you have Node.js 18+ installed.
2. Clone or open the repository.
3. Install dependencies:
   ```bash
   npm install
   ```
4. Install Playwright browsers (for E2E testing):
   ```bash
   npx playwright install chromium
   ```

## Run Instructions
Start the development server:
```bash
npm run dev
```
Open `http://localhost:3000` in your browser.

## Test Instructions
The project contains a strict test suite verifying unit, integration, and end-to-end behaviors.

To run unit tests with coverage report (target >80% for `src/lib`):
```bash
npm run test:unit
```

To run integration tests:
```bash
npm run test:integration
```

To run E2E tests:
```bash
npm run test:e2e
```

To run all tests:
```bash
npm run test
```

## Local Persistence Structure
All data is stored in the browser's `localStorage` to meet the deterministic offline-first requirement.

1. **`habit-tracker-users`**: Stores an array of `User` objects. Passwords are stored in plain text specifically for this stage's local simulation requirements.
2. **`habit-tracker-session`**: Stores the active logged-in user's `Session` object. If `null`, the user is logged out.
3. **`habit-tracker-habits`**: Stores an array of `Habit` objects. It tracks the habit owner (`userId`), the `frequency`, and an array of unique ISO date strings representing `completions`.

## PWA Implementation
The app behaves as an installable Progressive Web App:
- **`public/manifest.json`**: Provides the app metadata, colors, and 192x192 / 512x512 icons to the browser to enable the "Install App" prompt.
- **`public/sw.js`**: A custom Service Worker that intercepts network requests. On `install`, it pre-caches the app shell and core assets. On `fetch`, it implements a cache-falling-back-to-network strategy. If offline, it serves the cached shell so the app doesn't hard-crash.
- **Registration**: The service worker is registered on the client inside `src/app/layout.tsx`.

## Trade-offs or Limitations
- **Local Storage Limitations**: Data is strictly bound to the user's current browser. Clearing browser data will delete all habits and user accounts.
- **Security**: Because there is no backend, authentication is simulated. Passwords and sessions are visible in DevTools.
- **PWA Offline Sync**: The current Service Worker caches the app shell but does not implement a Background Sync API queue for actions taken while fully offline.

## Required Test File Mapping
| Test File | Behavior Verified |
|-----------|------------------|
| `tests/unit/slug.test.ts` | Validates that `getHabitSlug` returns consistent, lowercase, hyphenated slugs while removing invalid characters. |
| `tests/unit/validators.test.ts` | Validates that `validateHabitName` catches empty inputs and limits length to 60 chars. |
| `tests/unit/streaks.test.ts` | Verifies `calculateCurrentStreak` counts consecutive completed days backwards from today. |
| `tests/unit/habits.test.ts` | Verifies `toggleHabitCompletion` correctly adds/removes unique dates without mutating the original object. |
| `tests/integration/auth-flow.test.tsx` | Verifies the React form interactions for signup and login, ensuring local storage state updates and errors display. |
| `tests/integration/habit-form.test.tsx` | Verifies the dashboard logic for creating, editing, confirming deletions, and toggling completions within the UI component. |
| `tests/e2e/app.spec.ts` | Validates the full browser experience: splash screen timing, routing rules, full authenticated flows, state persistence on reload, and offline PWA shell loading. |
