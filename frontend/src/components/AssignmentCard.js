import React from 'react';
import {
  Box,
  Card,
  CardContent,
  Chip,
  Typography,
  Stack,
  LinearProgress
} from '@mui/material';
import { formatDate, getDaysUntilDue } from '../utils/helpers';

function AssignmentCard({ assignment }) {
  const daysUntil = getDaysUntilDue(assignment.due_date);
  const isOverdue = daysUntil !== null && daysUntil < 0;
  const isUrgent = daysUntil !== null && daysUntil <= 3;

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'submitted': return 'info';
      case 'graded': return 'success';
      case 'returned': return 'error';
      default: return 'default';
    }
  };

  return (
    <Card 
      sx={{ 
        mb: 2,
        borderLeft: `4px solid ${isOverdue ? '#d32f2f' : isUrgent ? '#f57c00' : '#1976d2'}`
      }}
    >
      <CardContent>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1 }}>
          <Box sx={{ flex: 1 }}>
            <Typography variant="h6" component="h3">
              {assignment.title}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {assignment.subject}
            </Typography>
          </Box>
          <Chip 
            label={assignment.status} 
            color={getStatusColor(assignment.status)} 
            size="small"
          />
        </Stack>

        {assignment.description && (
          <Typography variant="body2" sx={{ my: 1 }}>
            {assignment.description}
          </Typography>
        )}

        <Stack direction="row" spacing={1} sx={{ mt: 2, mb: 1 }}>
          <Chip 
            label={`Due: ${formatDate(assignment.due_date)}`} 
            size="small"
            color={isOverdue ? 'error' : isUrgent ? 'warning' : 'default'}
            variant="outlined"
          />
          {assignment.due_date && (
            <Chip 
              label={daysUntil < 0 ? `${Math.abs(daysUntil)} days overdue` : `${daysUntil} days left`}
              size="small"
              color={isOverdue ? 'error' : 'default'}
            />
          )}
        </Stack>

        {assignment.max_points && (
          <Box sx={{ mt: 2 }}>
            <Typography variant="caption" display="block" sx={{ mb: 0.5 }}>
              Progress
            </Typography>
            <LinearProgress 
              variant="determinate" 
              value={(assignment.earned_points / assignment.max_points) * 100 || 0}
              sx={{ mb: 1 }}
            />
            <Typography variant="caption" color="text.secondary">
              {assignment.earned_points || 0} / {assignment.max_points} points
            </Typography>
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export default AssignmentCard;
