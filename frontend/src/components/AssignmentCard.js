import {
  Box,
  Card,
  CardContent,
  Chip,
  Typography,
  Stack,
  LinearProgress,
  IconButton,
  Tooltip
} from '@mui/material';
import { formatDate, getDaysUntilDue } from '../utils/helpers';
import { MoreVert as MoreVertIcon, Visibility as VisibilityIcon } from '@mui/icons-material';

function AssignmentCard({ assignment }) {
  const daysUntil = getDaysUntilDue(assignment.due_date);
  const isOverdue = daysUntil !== null && daysUntil < 0;
  const isUrgent = daysUntil !== null && daysUntil <= 3 && daysUntil >= 0;
  
  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'submitted': return 'info';
      case 'graded': return 'success';
      case 'returned': return 'error';
      default: return 'default';
    }
  };

  const getPriorityColor = () => {
    if (isOverdue) return '#ef4444';
    if (isUrgent) return '#f59e0b';
    return '#6366f1';
  };

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        borderLeft: `4px solid ${getPriorityColor()}`,
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: '0 12px 24px rgba(0,0,0,0.1)',
        },
      }}
    >
      <CardContent sx={{ flexGrow: 1 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="flex-start" sx={{ mb: 1.5 }}>
          <Box sx={{ flex: 1, minWidth: 0 }}>
            <Typography variant="h6" component="h3" fontWeight={600} noWrap>
              {assignment.title}
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
              {assignment.subject}
            </Typography>
          </Box>
          <Tooltip title="View details">
            <IconButton size="small" sx={{ ml: 1 }}>
              <VisibilityIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        </Stack>

        {assignment.description && (
          <Typography 
            variant="body2" 
            sx={{ my: 1.5, color: 'text.secondary', lineHeight: 1.6 }}
            noWrap
          >
            {assignment.description}
          </Typography>
        )}

        <Stack direction="row" spacing={1} sx={{ mt: 2, mb: 1 }} flexWrap="wrap">
          <Chip 
            label={`Due: ${formatDate(assignment.due_date)}`} 
            size="small"
            sx={{
              bgcolor: isOverdue ? '#fee2e2' : isUrgent ? '#fef3c7' : '#e0e7ff',
              color: isOverdue ? '#dc2626' : isUrgent ? '#d97706' : '#4f46e5',
              fontWeight: 500,
            }}
            variant="filled"
          />
          {assignment.due_date && (
            <Chip 
              label={daysUntil < 0 ? `${Math.abs(daysUntil)}d overdue` : `${daysUntil}d left`}
              size="small"
              sx={{
                bgcolor: isOverdue ? '#fee2e2' : '#f1f5f9',
                color: isOverdue ? '#dc2626' : 'text.secondary',
                fontWeight: 500,
              }}
              variant="filled"
            />
          )}
          <Chip 
            label={assignment.status} 
            color={getStatusColor(assignment.status)} 
            size="small"
            sx={{ fontWeight: 500 }}
          />
        </Stack>

        {assignment.max_points && (
          <Box sx={{ mt: 2.5, pt: 2, borderTop: '1px solid #f1f5f9' }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
              <Typography variant="caption" fontWeight={600} color="text.secondary">
                Progress
              </Typography>
              <Typography variant="caption" fontWeight={600} color="primary.main">
                {assignment.earned_points || 0} / {assignment.max_points} pts
              </Typography>
            </Stack>
            <LinearProgress 
              variant="determinate" 
              value={(assignment.earned_points / assignment.max_points) * 100 || 0}
              sx={{ 
                height: 8, 
                borderRadius: 4,
                bgcolor: '#e0e7ff',
                '& .MuiLinearProgress-bar': {
                  borderRadius: 4,
                  bgcolor: getPriorityColor(),
                },
              }}
            />
          </Box>
        )}
      </CardContent>
    </Card>
  );
}

export default AssignmentCard;
