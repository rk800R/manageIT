export const formatDate = (dateString) => {
  if (!dateString) return 'No date';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', { 
    month: 'short', 
    day: 'numeric', 
    year: 'numeric' 
  });
};

export const getDaysUntilDue = (dateString) => {
  if (!dateString) return null;
  const dueDate = new Date(dateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  dueDate.setHours(0, 0, 0, 0);
  const diffTime = dueDate - today;
  return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
};

export const getPriorityColor = (daysUntil) => {
  if (daysUntil < 0) return 'error';
  if (daysUntil <= 3) return 'warning';
  return 'default';
};

export const sortAssignmentsByDueDate = (assignments) => {
  return [...assignments].sort((a, b) => {
    const dateA = a.due_date ? new Date(a.due_date) : new Date(9999, 0, 0);
    const dateB = b.due_date ? new Date(b.due_date) : new Date(9999, 0, 0);
    return dateA - dateB;
  });
};
