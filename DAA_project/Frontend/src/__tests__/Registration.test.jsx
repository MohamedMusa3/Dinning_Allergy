import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { BrowserRouter } from 'react-router-dom';
import { AuthProvider } from '../context/AuthContext';
import RegisterPage from '../pages/RegisterPage';

global.fetch = jest.fn();

const renderRegister = () =>
  render(
    <BrowserRouter>
      <AuthProvider>
        <RegisterPage />
      </AuthProvider>
    </BrowserRouter>
  );

describe('Registration Flow', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
  });

  test('renders registration form step 1', () => {
    renderRegister();
    expect(screen.getByText(/create your account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/^password$/i)).toBeInTheDocument();
  });

  test('validates required fields in step 1', async () => {
    renderRegister();
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));
    expect(await screen.findByText(/first name is required/i)).toBeInTheDocument();
  });

  test('proceeds to step 2 with valid data', async () => {
    renderRegister();
    await userEvent.type(screen.getByLabelText(/first name/i), 'John');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email address/i), 'john.doe@gmail.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'password123');
    await userEvent.selectOptions(screen.getByLabelText(/country/i), 'United States');

    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    expect(await screen.findByText(/allergic ingredients/i)).toBeInTheDocument();
  });

  test('submits registration form successfully', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Registration successful' }),
    });

    renderRegister();
    await userEvent.type(screen.getByLabelText(/first name/i), 'John');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email address/i), 'john.doe@gmail.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'password123');
    await userEvent.selectOptions(screen.getByLabelText(/country/i), 'United States');
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    await screen.findByText(/allergic ingredients/i);
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith(
        '/api/users',
        expect.objectContaining({ method: 'POST' })
      );
    });

    expect(await screen.findByText(/you're in/i)).toBeInTheDocument();
  });

  test('handles registration error', async () => {
    global.fetch.mockResolvedValueOnce({
      ok: false,
      json: async () => ({ error: 'Email already registered' }),
    });

    renderRegister();
    await userEvent.type(screen.getByLabelText(/first name/i), 'John');
    await userEvent.type(screen.getByLabelText(/last name/i), 'Doe');
    await userEvent.type(screen.getByLabelText(/email address/i), 'john.doe@gmail.com');
    await userEvent.type(screen.getByLabelText(/^password$/i), 'password123');
    await userEvent.type(screen.getByLabelText(/confirm password/i), 'password123');
    await userEvent.selectOptions(screen.getByLabelText(/country/i), 'United States');
    fireEvent.click(screen.getByRole('button', { name: /continue/i }));

    await screen.findByText(/allergic ingredients/i);
    fireEvent.click(screen.getByRole('button', { name: /create account/i }));

    expect(await screen.findByText(/email already registered/i)).toBeInTheDocument();
  });
});
