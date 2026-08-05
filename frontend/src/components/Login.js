import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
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
  Paper,
  Stack,
  Avatar,
  InputAdornment,
  IconButton
} from '@mui/material';
import { Google as GoogleIcon, Visibility, VisibilityOff, Email, Lock } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useAssignments } from '../context/AssignmentContext';
import apiClient from '../services/api';

function Login() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    if (isAuthenticated) {
      const from = location.state?.from?.pathname || '/dashboard';
      navigate(from, { replace: true });
    }
  }, [isAuthenticated, navigate, location]);

  const { addAssignments, setLoading: setAssignmentLoading, setError: setAssignmentError } = useAssignments();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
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
      login(token, { email: email || 'user@example.com' });
      
      // Fetch assignments
      setAssignmentLoading(true);
      const response = await apiClient.get('/db/assignments', {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.assignments) {
        addAssignments(response.data.assignments);
        setSuccess('Logged in successfully! Redirecting...');
        setTimeout(() => navigate('/dashboard'), 1500);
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
    <Card 
      elevation={0}
      sx={{ 
        borderRadius: 3,
        overflow: 'hidden',
        boxShadow: '0 24px 48px rgba(0,0,0,0.1)',
      }}
    >
      <CardContent sx={{ p: 5 }}>
        <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Avatar 
            sx={{ 
              width: 64, 
              height: 64, 
              mx: 'auto', 
              mb: 2,
              bgcolor: '#6366f1',
              boxShadow: '0 8px 16px rgba(99, 102, 241, 0.3)',
            }}
          >
            <Email fontSize="large" />
          </Avatar>
          <Typography variant="h4" component="h1" fontWeight={700} gutterBottom>
            Welcome Back
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Sign in to manage your assignments and track your progress
          </Typography>
        </Box>

        {error && <Alert severity="error" sx={{ mb: 3, borderRadius: 2 }}>{error}</Alert>}
        {success && <Alert severity="success" sx={{ mb: 3, borderRadius: 2 }}>{success}</Alert>}

        <Box component="form" onSubmit={handleTokenSubmit} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Button
            variant="outlined"
            startIcon={<GoogleIcon />}
            onClick={handleLogin}
            fullWidth
            size="large"
            disabled={loading}
            sx={{ 
              py: 1.5,
              borderRadius: 2,
              borderWidth: 2,
            }}
          >
            Continue with Google
          </Button>

          <Divider sx={{ my: 2 }}>or sign in with token</Divider>

          <TextField
            label="Email Address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            fullWidth
            disabled={loading}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Email color="action" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />

          <TextField
            label="Access Token"
            type={showToken ? 'text' : 'password'}
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="Paste your access token here"
            fullWidth
            multiline
            rows={3}
            disabled={loading}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    onClick={() => setShowToken(!showToken)}
                    edge="end"
                    disabled={loading}
                  >
                    {showToken ? <VisibilityOff /> : <Visibility />}
                  </IconButton>
                </InputAdornment>
              ),
              startAdornment: (
                <InputAdornment position="start">
                  <Lock color="action" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />

          <Button
            type="submit"
            variant="contained"
            color="primary"
            fullWidth
            size="large"
            disabled={loading || !token.trim()}
            sx={{ 
              py: 1.5,
              borderRadius: 2,
              mt: 1,
            }}
          >
            {loading ? <CircularProgress size={24} /> : 'Sign In'}
          </Button>
        </Box>

        <Paper 
          sx={{ 
            p: 3, 
            mt: 4, 
            backgroundColor: '#f8fafc',
            borderRadius: 2,
            border: '1px solid #e2e8f0',
          }} 
        >
          <Typography variant="caption" display="block" gutterBottom fontWeight={600}>
            ℹ️ Development Mode
          </Typography>
          <Typography variant="caption" display="block" color="text.secondary" sx={{ mt: 1, lineHeight: 1.6 }}>
            This is a development login form. For production, implement proper OAuth2 flow with secure token handling.
            Your token will be stored securely and never shared with third parties.
          </Typography>
        </Paper>
      </CardContent>
    </Card>
  );
}

export default Login;