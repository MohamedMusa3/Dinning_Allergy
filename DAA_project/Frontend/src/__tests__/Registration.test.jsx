import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import HomePage from '../HomePage';

// Mock fetch globally
global.fetch = jest.fn();

describe('Registration Flow', () => {
  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
  });

  test('renders registration button', () => {
    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    expect(registerButton).toBeInTheDocument();
  });

  test('opens registration modal when button is clicked', () => {
    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    expect(screen.getByText(/create an account/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
  });

  test('validates required fields in step 1', async () => {
    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    
    expect(screen.getByText(/please enter both email and password to continue/i)).toBeInTheDocument();
  });

  test('proceeds to step 2 with valid email and password', async () => {
    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    
    await userEvent.type(emailInput, 'test@example.com');
    await userEvent.type(passwordInput, 'password123');
    
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    
    expect(screen.getByText(/allergic ingredients/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/list your allergic ingredients/i)).toBeInTheDocument();
  });

  test('submits registration form successfully', async () => {
    // Mock successful API response
    global.fetch.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ message: 'Registration successful' })
    });

    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    // Fill step 1
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    await userEvent.type(emailInput, 'test@example.com');
    await userEvent.type(passwordInput, 'password123');
    
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    
    // Fill step 2
    const allergiesInput = screen.getByLabelText(/list your allergic ingredients/i);
    await userEvent.type(allergiesInput, 'peanuts, shellfish');
    
    const submitButton = screen.getByRole('button', { name: /submit/i });
    fireEvent.click(submitButton);
    
    // Verify API call
    await waitFor(() => {
      expect(global.fetch).toHaveBeenCalledWith('/api/users', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: 'test@example.com',
          password: 'password123',
          allergies: ['peanuts', 'shellfish']
        }),
      });
    });
    
    // Verify success message
    expect(screen.getByText(/registration successful/i)).toBeInTheDocument();
  });

  test('handles registration error', async () => {
    // Mock failed API response
    global.fetch.mockRejectedValueOnce(new Error('Registration failed'));

    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    // Fill step 1
    const emailInput = screen.getByLabelText(/email address/i);
    const passwordInput = screen.getByLabelText(/password/i);
    await userEvent.type(emailInput, 'test@example.com');
    await userEvent.type(passwordInput, 'password123');
    
    const nextButton = screen.getByRole('button', { name: /next/i });
    fireEvent.click(nextButton);
    
    // Fill step 2
    const allergiesInput = screen.getByLabelText(/list your allergic ingredients/i);
    await userEvent.type(allergiesInput, 'peanuts, shellfish');
    
    const submitButton = screen.getByRole('button', { name: /submit/i });
    fireEvent.click(submitButton);
    
    // Verify error message
    await waitFor(() => {
      expect(screen.getByText(/error submitting form/i)).toBeInTheDocument();
    });
  });

  test('closes modal when clicking outside', async () => {
    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    const modal = screen.getByRole('dialog');
    fireEvent.click(modal);
    
    await waitFor(() => {
      expect(screen.queryByText(/create an account/i)).not.toBeInTheDocument();
    });
  });

  test('closes modal when pressing escape key', async () => {
    render(<HomePage />);
    const registerButton = screen.getByRole('button', { name: /create your profile/i });
    fireEvent.click(registerButton);
    
    fireEvent.keyDown(document, { key: 'Escape' });
    
    await waitFor(() => {
      expect(screen.queryByText(/create an account/i)).not.toBeInTheDocument();
    });
  });
}); 