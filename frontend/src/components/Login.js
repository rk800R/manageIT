import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  TextField,
  Typography,
  Alert,
  Divider,
  Paper
} from '@mui/material';
import { Google as GoogleIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useAssignments } from '../context/AssignmentContext';
import apiClient from '../services/api';

function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/');
    }
  }, [isAuthenticated, navigate]);

  const { addAssignments, setLoading: setAssignmentLoading, setError: setAssignmentError } = useAssignments();
  const [token, setToken] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleLogin = () => {
    // In production, use proper OAuth flow
    const clientId = process.env.REACT_APP_GOOGLE_CLIENT_ID;
    const redirectUri = `${window.location.origin}/auth/callback`;
    const scope = 'https://www.googleapis.com/auth/classroom.courses.readonly https://www.googleapis.com/auth/classroom.coursework.me.readonly https://www.googleapis.com/auth/calendar';
    
    const authUrl = `https://accounts.google.com/o/oauth2/auth?client_id=${clientId}&redirect_uri=${redirectUri}&scope=${scope}&response_type=token&access_type=offline`;
    window.location.href = authUrl;
  };

  const handleTokenSubmit = async (e) => {
    e.preventDefault();
    
    if (!token.trim()) {
      setError('Please enter a valid token');
      return;
    }

    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Store token
      login(token, { email: 'user@example.com' });
      
      // Fetch assignments
      setAssignmentLoading(true);
      const response = await apiClient.get('/db/assignments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.assignments) {
        addAssignments(response.data.assignments);
        setSuccess('Logged in successfully!');
      }
    } catch (err) {
      const errorMsg = err.response?.data?.detail || err.message || 'Login failed';
      setError(errorMsg);
      setAssignmentError(errorMsg);
    } finally {
      setLoading(false);
      setAssignmentLoading(false);
    }
  };

  return (
    <Container maxWidth="sm">
      <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', justifyContent: 'center' }}>
        <Card elevation={3}>
          <CardContent sx={{ p: 4 }}>
            <Typography variant="h4" component="h1" gutterBottom sx={{ textAlign: 'center', mb: 1 }}>
              Academic Automation
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', mb: 3 }}>
              Manage your assignments and calendar in one place
            </Typography>

            {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
            {success && <Alert severity="success" sx={{ mb: 2 }}>{success}</Alert>}

            <Box component="form" onSubmit={handleTokenSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Button
                variant="outlined"
                startIcon={<GoogleIcon />}
                onClick={handleLogin}
                fullWidth
                size="large"
                disabled={loading}
              >
                Sign in with Google
              </Button>

              <Divider sx={{ my: 1 }}>OR</Divider>

              <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center' }}>
                For development: Enter your Google OAuth token
              </Typography>

              <TextField
                label="Access Token"
                type="password"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste your access token here"
                fullWidth
                multiline
                rows={4}
                disabled={loading}
                inputProps={{
                  'aria-label': 'Access token input',
                  'aria-describedby': 'token-description'
                }}
              />

              <Button
                type="submit"
                variant="contained"
                color="primary"
                fullWidth
                size="large"
                disabled={loading || !token.trim()}
              >
                {loading ? <CircularProgress size={24} /> : 'Submit'}
              </Button>
            </Box>

            <Paper sx={{ p: 2, mt: 3, backgroundColor: '#f5f5f5' }}>
              <Typography variant="caption" display="block" gutterBottom>
                <strong>Note:</strong> This is a development login form. For production, implement proper OAuth2 flow with secure token handling.
              </Typography>
              <Typography variant="caption" display="block" sx={{ mt: 1 }}>
                Your token will be stored securely and never shared with third parties.
              </Typography>
            </Paper>
          </CardContent>
        </Card>
      </Box>
    </Container>
  );
}

export default Login;