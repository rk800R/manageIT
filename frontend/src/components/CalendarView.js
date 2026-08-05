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
  Chip,
  Grid,
  Card,
  CardContent,
  Avatar,
  Stack
} from '@mui/material';
import { Event as EventIcon, AccessTime as TimeIcon, LocationOn as LocationIcon } from '@mui/icons-material';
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

  const getEventColor = (index) => {
    const colors = ['#6366f1', '#ec4899', '#10b981', '#f59e0b', '#3b82f6', '#8b5cf6'];
    return colors[index % colors.length];
  };

  if (loading) {
    return (
      <Container maxWidth="md" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Typography variant="h4" component="h2" fontWeight={700} gutterBottom sx={{ mb: 1 }}>
        Calendar Events
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
        Stay up to date with your upcoming events and deadlines
      </Typography>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      {!error && events.length === 0 && (
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Avatar sx={{ bgcolor: '#e0e7ff', color: '#6366f1', width: 56, height: 56, mx: 'auto', mb: 2 }}>
            <EventIcon />
          </Avatar>
          <Typography variant="h6" gutterBottom>
            No Upcoming Events
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Your calendar is clear. Enjoy your free time! 🎉
          </Typography>
        </Card>
      )}

      {events.length > 0 && (
        <Grid container spacing={2}>
          {events.map((event, index) => (
            <Grid item xs={12} md={6} lg={4} key={event.id || index}>
              <Card 
                sx={{
                  height: '100%',
                  borderLeft: `4px solid ${getEventColor(index)}`,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                  },
                }}
              >
                <CardContent>
                  <Stack direction="row" spacing={2} sx={{ mb: 2 }}>
                    <Avatar 
                      sx={{ 
                        bgcolor: `${getEventColor(index)}20`,
                        color: getEventColor(index),
                        width: 48,
                        height: 48,
                      }}
                    >
                      <EventIcon />
                    </Avatar>
                    <Box sx={{ flex: 1 }}>
                      <Typography variant="h6" noWrap sx={{ mb: 0.5 }}>
                        {event.summary || 'No Title'}
                      </Typography>
                      <Chip 
                        label={formatEventDate(event)}
                        size="small"
                        variant="outlined"
                        sx={{ fontSize: '0.75rem' }}
                      />
                    </Box>
                  </Stack>
                  
                  {event.location && (
                    <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1 }}>
                      <LocationIcon fontSize="small" color="action" />
                      <Typography variant="body2" color="text.secondary" noWrap>
                        {event.location}
                      </Typography>
                    </Stack>
                  )}
                  
                  {event.description && (
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ mt: 2, lineHeight: 1.6 }}
                      noWrap
                    >
                      {event.description}
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      )}
    </Container>
  );
};

export default CalendarView;