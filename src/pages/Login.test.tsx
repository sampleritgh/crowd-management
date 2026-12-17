import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import AuthProvider from '../context/AuthProvider';
import Login from './Login';
import { authApi } from '../api/endpoints';

// Replace the real API with a fake one, so tests never call the server
vi.mock('../api/endpoints', () => ({
  authApi: { login: vi.fn() },
}));

function renderLogin(url = '/login') {
  render(
    <MemoryRouter initialEntries={[url]}>
      <AuthProvider>
        <Login />
      </AuthProvider>
    </MemoryRouter>
  );
}

function fillForm(email: string, password: string) {
  fireEvent.change(screen.getByLabelText('Log In'), { target: { value: email } });
  fireEvent.change(screen.getByLabelText('Password'), { target: { value: password } });
}

describe('Login page', () => {
  it('keeps the Login button disabled until both fields are filled', () => {
    renderLogin();
    const button = screen.getByRole('button', { name: 'Login' });
    expect(button).toBeDisabled();

    fillForm('user@test.com', 'secret');
    expect(button).toBeEnabled();
  });

  it('shows an error message when the server rejects the credentials', async () => {
    const unauthorized = Object.assign(new Error('Unauthorized'), {
      isAxiosError: true,
      response: { status: 401 },
    });
    vi.mocked(authApi.login).mockRejectedValueOnce(unauthorized);

    renderLogin();
    fillForm('user@test.com', 'wrong-password');
    fireEvent.click(screen.getByRole('button', { name: 'Login' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid email or password.');
  });

  it('shows and hides the password with the eye button', () => {
    renderLogin();
    const passwordInput = screen.getByLabelText('Password');
    expect(passwordInput).toHaveAttribute('type', 'password');

    fireEvent.click(screen.getByRole('button', { name: 'Show password' }));
    expect(passwordInput).toHaveAttribute('type', 'text');

    fireEvent.click(screen.getByRole('button', { name: 'Hide password' }));
    expect(passwordInput).toHaveAttribute('type', 'password');
  });

  it('tells the user when their session has expired', () => {
    renderLogin('/login?expired=1');
    expect(screen.getByRole('status')).toHaveTextContent('Your session has expired. Please log in again.');
  });
});
