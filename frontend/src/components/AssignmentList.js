import React, { useEffect, useState, useCallback } from 'react';
import {
  Box,
  Container,
  Typography,
  Button,
  CircularProgress,
  Alert,
  Stack
} from '@mui/material';
import { Refresh as RefreshIcon } from '@mui/icons-material';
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

  const pendingCount = assignments.filter(a => a.status === 'pending').length;

  return (
    <Container maxWidth="md" sx={{ py: 4 }}>
      <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 3 }}>
        <Box>
          <Typography variant="h4" component="h2" gutterBottom>
            Assignments
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {pendingCount} pending assignment{pendingCount !== 1 ? 's' : ''}
          </Typography>
        </Box>
        <Stack direction="row" spacing={2}>
          <Button
            startIcon={<RefreshIcon />}
            onClick={syncFromGoogle}
            disabled={syncing || loading}
          >
            {syncing ? 'Syncing...' : 'Sync with Google'}
          </Button>
        </Stack>
      </Stack>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      {assignments.length === 0 ? (
        <Alert severity="info">
          No assignments found. Try syncing with Google Classroom or add assignments manually.
        </Alert>
      ) : (
        <Box sx={{ mt: 3 }}>
          {assignments
            .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
            .map((assignment) => (
              <AssignmentCard key={assignment.id} assignment={assignment} />
            ))}
        </Box>
      )}
    </Container>
  );
}

export default AssignmentList;
