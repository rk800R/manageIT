import React from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Avatar, 
  Stack,
  Grid,
  Chip
} from '@mui/material';
import { 
  School as SchoolIcon, 
  Event as EventIcon, 
  CheckCircle as CheckCircleIcon,
  TrendingUp as TrendingUpIcon
} from '@mui/icons-material';
import { useAssignments } from '../context/AssignmentContext';

const Dashboard = () => {
  const { assignments } = useAssignments();
  
  const stats = {
    total: assignments.length,
    pending: assignments.filter(a => a.status === 'pending').length,
    submitted: assignments.filter(a => a.status === 'submitted').length,
    graded: assignments.filter(a => a.status === 'graded').length,
  };

  const upcomingAssignments = assignments
    .filter(a => a.status === 'pending')
    .sort((a, b) => new Date(a.due_date) - new Date(b.due_date))
    .slice(0, 3);

  const statCards = [
    {
      title: 'Total Assignments',
      value: stats.total,
      icon: <SchoolIcon />,
      color: '#6366f1',
      bgcolor: '#e0e7ff',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: <EventIcon />,
      color: '#f59e0b',
      bgcolor: '#fef3c7',
    },
    {
      title: 'Submitted',
      value: stats.submitted,
      icon: <CheckCircleIcon />,
      color: '#10b981',
      bgcolor: '#d1fae5',
    },
    {
      title: 'Graded',
      value: stats.graded,
      icon: <TrendingUpIcon />,
      color: '#ec4899',
      bgcolor: '#fce7f3',
    },
  ];

  return (
    <Box>
      <Typography variant="h4" fontWeight={700} gutterBottom sx={{ mb: 1 }}>
        Welcome Back! 👋
      </Typography>
      <Typography variant="body1" color="text.secondary" sx={{ mb: 4 }}>
        Here's an overview of your academic progress
      </Typography>

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card 
              sx={{ 
                height: '100%',
                transition: 'transform 0.2s, box-shadow 0.2s',
                '&:hover': {
                  transform: 'translateY(-4px)',
                  boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
                },
              }}
            >
              <CardContent>
                <Stack direction="row" alignItems="center" spacing={2}>
                  <Avatar 
                    sx={{ 
                      bgcolor: stat.bgcolor,
                      color: stat.color,
                      width: 56,
                      height: 56,
                    }}
                  >
                    {stat.icon}
                  </Avatar>
                  <Box>
                    <Typography variant="h4" fontWeight={700}>
                      {stat.value}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {stat.title}
                    </Typography>
                  </Box>
                </Stack>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Upcoming Assignments */}
      <Typography variant="h5" fontWeight={600} sx={{ mb: 2 }}>
        Upcoming Deadlines
      </Typography>
      
      {upcomingAssignments.length > 0 ? (
        <Grid container spacing={2}>
          {upcomingAssignments.map((assignment) => (
            <Grid item xs={12} md={4} key={assignment.id}>
              <Card 
                sx={{
                  height: '100%',
                  borderLeft: `4px solid #6366f1`,
                  transition: 'transform 0.2s',
                  '&:hover': {
                    transform: 'translateX(4px)',
                  },
                }}
              >
                <CardContent>
                  <Typography variant="h6" noWrap sx={{ mb: 1 }}>
                    {assignment.title}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                    {assignment.subject}
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap">
                    <Chip 
                      label={`Due: ${new Date(assignment.due_date).toLocaleDateString()}`}
                      size="small"
                      variant="outlined"
                    />
                    <Chip 
                      label={assignment.status}
                      size="small"
                      color="warning"
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          ))}
        </Grid>
      ) : (
        <Card sx={{ p: 3, textAlign: 'center' }}>
          <Typography variant="body1" color="text.secondary">
            No upcoming assignments! 🎉
          </Typography>
        </Card>
      )}
    </Box>
  );
};

export default Dashboard;
