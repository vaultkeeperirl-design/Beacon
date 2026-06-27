import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import { MemoryRouter } from 'react-router-dom';
import Login from './Login';
import { P2PProvider } from '../context/P2PContext';

// Mock the context since it uses complex logic
vi.mock('../context/P2PContext', async () => {
  const actual = await vi.importActual('../context/P2PContext');
  return {
    ...actual,
    useP2PSettings: () => ({
      login: vi.fn(),
      isLoading: false,
    }),
  };
});

describe('Login Component', () => {
  it('toggles password visibility when the button is clicked', () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>
    );

    const passwordInput = screen.getByLabelText('Password');
    const toggleButton = screen.getByRole('button', { name: /Show password/i });

    // Initial state
    expect(passwordInput.type).toBe('password');
    expect(toggleButton).toBeInTheDocument();

    // Click to show
    fireEvent.click(toggleButton);
    expect(passwordInput.type).toBe('text');
    expect(screen.getByRole('button', { name: /Hide password/i })).toBeInTheDocument();

    // Click to hide again
    fireEvent.click(screen.getByRole('button', { name: /Hide password/i }));
    expect(passwordInput.type).toBe('password');
    expect(screen.getByRole('button', { name: /Show password/i })).toBeInTheDocument();
  });
});
