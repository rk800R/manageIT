import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Stack,
  Grid,
  Fab
} from '@mui/material';
import { Refresh as RefreshIcon, Add as AddIcon } from '@mui/icons-material';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useAssignments } from '../context/AssignmentContext';
import AssignmentCard from './AssignmentCard';
import apiClient from '../services/api';

function AssignmentList() {
  const { token } = useAuth();
  const navigate = useNavigate();
  const { assignments, loading, error, addAssignments, setLoading, setError } = useAssignments();
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);

  const fetchAssignments = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await apiClient.get('/db/assignments');
      if (response.data.assignments) {
        addAssignments(response.data.assignments);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch assignments');
    } finally {
      setLoading(false);
    }
  }, [setLoading, setError, addAssignments]);

  useEffect(() => {
    if (token && assignments.length === 0) {
      fetchAssignments();
    }
  }, [token, assignments.length, fetchAssignments]);

  const syncFromGoogle = async () => {
    setSyncing(true);
    setError(null);
    try {
      const response = await apiClient.get('/assignments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data.assignments) {
        addAssignments(response.data.assignments);
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to sync with Google Classroom');
    } finally {
      setSyncing(false);
    }
  };

  const pendingAssignments = assignments.filter(a => a.status === 'pending');
  const submittedAssignments = assignments.filter(a => a.status === 'submitted');
  const gradedAssignments = assignments.filter(a => a.status === 'graded' || a.status === 'returned');

  const AssignmentSection = ({ title, items, icon }) => (
    <Box sx={{ mb: 4 }}>
      <Typography variant="h6" fontWeight={600} sx={{ mb: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
        {icon}
        {title} ({items.length})
      </Typography>
      {items.length === 0 ? (
        <Alert severity="info" sx={{ borderRadius: 2 }}>
          No {title.toLowerCase()} found
        </Alert>
      ) : (
        <Grid container spacing={2}>
          {items.map((assignment) => (
            <Grid item xs={12} md={6} key={assignment.id}>
              <AssignmentCard assignment={assignment} />
            </Grid>
          ))}
        </Grid>
      )}
    </Box>
  );

  if (!token) {
    return (
      <Container maxWidth="md" sx={{ py: 4, textAlign: 'center' }}>
        <Typography variant="h6">Please log in to view assignments</Typography>
      </Container>
    );
  }

  if (loading && assignments.length === 0) {
    return (
      <Container maxWidth="md" sx={{ py: 4, display: 'flex', justifyContent: 'center' }}>
        <CircularProgress />
      </Container>
    );
  }

  return (
    <Container maxWidth="lg" sx={{ py: 2 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h2" fontWeight={700} gutterBottom>
            Assignments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Manage and track all your coursework
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            startIcon={<RefreshIcon />}
            onClick={syncFromGoogle}
            disabled={syncing || loading}
            variant="contained"
            color="primary"
          >
            {syncing ? 'Syncing...' : 'Sync'}
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>
          {error}
        </Alert>
      )}

      <AssignmentSection 
        title="Pending" 
        items={pendingAssignments.sort((a, b) => new Date(a.due_date) - new Date(b.due_date))}
        icon={<Alert color="warning" style={{ fontSize: 20 }} />}
      />
      
      <AssignmentSection 
        title="Submitted" 
        items={submittedAssignments}
        icon={<Alert color="info" style={{ fontSize: 20 }} />}
      />
      
      <AssignmentSection 
        title="Graded" 
        items={gradedAssignments}
        icon={<Alert color="success" style={{ fontSize: 20 }} />}
      />

      <Fab 
        color="primary" 
        sx={{ position: 'fixed', bottom: 24, right: 24 }}
        component={Link}
        to="/assignments/new"
      >
        <AddIcon />
      </Fab>
    </Container>
  );
}

export default AssignmentList;
