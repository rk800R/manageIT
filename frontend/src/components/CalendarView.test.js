import React from 'react';
import { render, screen, waitFor } from '@testing-library/react';
import '@testing-library/jest-dom';
import CalendarView from './CalendarView';
import { fetchCalendarEvents } from '../services/api';

// Mock the API
jest.mock('../services/api');
const mockFetchCalendarEvents = fetchCalendarEvents;

describe('CalendarView', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('renders loading state initially', () => {
    mockFetchCalendarEvents.mockResolvedValue({ data: { events: [] } });
    render(<CalendarView />);
    expect(screen.getByText('Loading calendar events...')).toBeInTheDocument();
  });

  test('renders events after loading', async () => {
    const mockEvents = [
      { id: '1', summary: 'Meeting', start: { dateTime: '2023-01-01T10:00:00Z' } },
      { id: '2', summary: 'Appointment', start: { date: '2023-01-02' } }
    ];
    mockFetchCalendarEvents.mockResolvedValue({ data: { events: mockEvents } });

    render(<CalendarView />);

    await waitFor(() => {
      expect(screen.getByText('Meeting')).toBeInTheDocument();
      expect(screen.getByText('Appointment')).toBeInTheDocument();
    });
  });

  test('renders error state on failure', async () => {
    mockFetchCalendarEvents.mockRejectedValue(new Error('API Error'));

    render(<CalendarView />);

    await waitFor(() => {
      expect(screen.getByText('Failed to load calendar events')).toBeInTheDocument();
    });
  });
});