import React from 'react';
import { render, screen } from '@testing-library/react';
import Login from '../components/Login';
import { AuthProvider } from '../context/AuthContext';
import { AssignmentProvider } from '../context/AssignmentContext';

const Wrapper = ({ children }) => (
  <AuthProvider>
    <AssignmentProvider>
      {children}
    </AssignmentProvider>
  </AuthProvider>
);

describe('Login Component', () => {
  test('should render login form', () => {
    render(
      <Wrapper>
        <Login />
      </Wrapper>
    );

    expect(screen.getByText(/Academic Automation/i)).toBeInTheDocument();
    expect(screen.getByText(/Sign in with Google/i)).toBeInTheDocument();
  });

  test('should have token input field', () => {
    render(
      <Wrapper>
        <Login />
      </Wrapper>
    );

    const input = screen.getByPlaceholderText(/Paste your access token/i);
    expect(input).toBeInTheDocument();
  });

  test('should have submit button', () => {
    render(
      <Wrapper>
        <Login />
      </Wrapper>
    );

    const button = screen.getByRole('button', { name: /Submit/i });
    expect(button).toBeInTheDocument();
  });
});
