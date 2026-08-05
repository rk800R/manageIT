import React, { useState, useEffect } from 'react';
import { 
  Container, 
  Typography, 
  Paper, 
  List, 
  ListItem, 
  ListItemText, 
  ListItemIcon, 
  CircularProgress, 
  Alert,
  Box,
  Divider,
  Chip
} from '@mui/material';
import { Event as EventIcon, AccessTime as TimeIcon } from '@mui/icons-material';
import { fetchCalendarEvents } from '../services/api';

const CalendarView = () => {
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadEvents = async () => {
      try {
        const response = await fetchCalendarEvents();
        setEvents(response.data.events || []);
      } catch (err) {
        console.error(err);
        setError('Failed to load calendar events. Please try refreshing or checking your connection.');
      } finally {
        setLoading(false);
      }
    };
    loadEvents();
  }, []);

  const formatEventDate = (event) => {
    if (event.start.dateTime) {
      return new Date(event.start.dateTime).toLocaleString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: 'numeric',
      });
    }
    // All day event
    if (event.start.date) {
      return new Date(event.start.date).toLocaleDateString('en-US', {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      }) + ' (All Day)';
    }
    return 'Unknown Date';
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Typography variant="h4" component="h2" gutterBottom sx={{ mb: 3 }}>
        Calendar Events
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {!error && events.length === 0 && (
        <Alert severity="info">
          No upcoming events found in your calendar.
        </Alert>
      )}

      {events.length > 0 && (
        <Paper elevation={2}>
          <List>
            {events.map((event, index) => (
              <React.Fragment key={event.id || index}>
                <ListItem alignItems="flex-start" sx={{ py: 2 }}>
                  <ListItemIcon>
                    <EventIcon color="primary" />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Typography variant="h6" component="div">
                        {event.summary || 'No Title'}
                      </Typography>
                    }
                    secondary={
                      <Box sx={{ mt: 1, display: 'flex', alignItems: 'center', gap: 1 }}>
                        <TimeIcon color="action" sx={{ fontSize: '1rem', verticalAlign: 'text-bottom', mr: 0.5 }} />
                        <Typography variant="body2" color="text.secondary" component="span">
                          {formatEventDate(event)}
                        </Typography>
                        {event.location && (
                          <Chip 
                            label={event.location} 
                            size="small" 
                            variant="outlined" 
                            sx={{ ml: 1 }} 
                          />
                        )}
                      </Box>
                    }
                  />
                </ListItem>
                {index < events.length - 1 && <Divider variant="inset" component="li" />}
              </React.Fragment>
            ))}
          </List>
        </Paper>
      )}
    </Container>
  );
};

export default CalendarView;