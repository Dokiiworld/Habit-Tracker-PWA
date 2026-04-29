import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import SignupPage from '../../src/app/signup/page';
import LoginPage from '../../src/app/login/page';
import { getUsers, getSession } from '../../src/lib/storage';

// Mock Next.js router
vi.mock('next/navigation', () => ({
  useRouter: () => ({
    push: vi.fn(),
  }),
}));

describe('auth flow', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('submits the signup form and creates a session', () => {
    render(<SignupPage />);
    
    fireEvent.change(screen.getByTestId('auth-signup-email'), { target: { value: 'test@example.com' } });
    fireEvent.change(screen.getByTestId('auth-signup-password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByTestId('auth-signup-submit'));

    const users = getUsers();
    expect(users).toHaveLength(1);
    expect(users[0].email).toBe('test@example.com');
    
    const session = getSession();
    expect(session).not.toBeNull();
    expect(session?.email).toBe('test@example.com');
  });

  it('shows an error for duplicate signup email', () => {
    render(<SignupPage />);
    
    // First signup
    fireEvent.change(screen.getByTestId('auth-signup-email'), { target: { value: 'duplicate@example.com' } });
    fireEvent.change(screen.getByTestId('auth-signup-password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByTestId('auth-signup-submit'));

    // Second signup with same email
    fireEvent.change(screen.getByTestId('auth-signup-email'), { target: { value: 'duplicate@example.com' } });
    fireEvent.click(screen.getByTestId('auth-signup-submit'));

    expect(screen.getByText('User already exists')).toBeInTheDocument();
  });

  it('submits the login form and stores the active session', () => {
    // Manually create user to login
    localStorage.setItem('habit-tracker-users', JSON.stringify([{
      id: '1', email: 'login@example.com', password: 'password123', createdAt: new Date().toISOString()
    }]));

    render(<LoginPage />);
    
    fireEvent.change(screen.getByTestId('auth-login-email'), { target: { value: 'login@example.com' } });
    fireEvent.change(screen.getByTestId('auth-login-password'), { target: { value: 'password123' } });
    fireEvent.click(screen.getByTestId('auth-login-submit'));

    const session = getSession();
    expect(session).not.toBeNull();
    expect(session?.email).toBe('login@example.com');
  });

  it('shows an error for invalid login credentials', () => {
    render(<LoginPage />);
    
    fireEvent.change(screen.getByTestId('auth-login-email'), { target: { value: 'wrong@example.com' } });
    fireEvent.change(screen.getByTestId('auth-login-password'), { target: { value: 'wrongpass' } });
    fireEvent.click(screen.getByTestId('auth-login-submit'));

    expect(screen.getByText('Invalid email or password')).toBeInTheDocument();
  });
});
