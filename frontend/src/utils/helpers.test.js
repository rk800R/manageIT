import { formatDate, getDaysUntilDue, getPriorityColor, sortAssignmentsByDueDate } from '../utils/helpers';

describe('Helper Functions', () => {
  describe('formatDate', () => {
    test('should format date correctly', () => {
      const result = formatDate('2024-12-25');
      expect(result).toBeTruthy();
    });

    test('should handle null dates', () => {
      const result = formatDate(null);
      expect(result).toBe('No date');
    });

    test('should handle empty dates', () => {
      const result = formatDate('');
      expect(result).toBe('No date');
    });
  });

  describe('getDaysUntilDue', () => {
    test('should calculate days correctly', () => {
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(tomorrow.getDate() + 1);
      
      const days = getDaysUntilDue(tomorrow.toISOString());
      expect(days).toBe(1);
    });

    test('should return null for no date', () => {
      const result = getDaysUntilDue(null);
      expect(result).toBeNull();
    });

    test('should handle past dates', () => {
      const yesterday = new Date();
      yesterday.setDate(yesterday.getDate() - 1);
      
      const days = getDaysUntilDue(yesterday.toISOString());
      expect(days).toBeLessThan(0);
    });
  });

  describe('getPriorityColor', () => {
    test('should return error for overdue', () => {
      expect(getPriorityColor(-1)).toBe('error');
    });

    test('should return warning for urgent', () => {
      expect(getPriorityColor(2)).toBe('warning');
    });

    test('should return default for normal', () => {
      expect(getPriorityColor(10)).toBe('default');
    });
  });

  describe('sortAssignmentsByDueDate', () => {
    test('should sort assignments by due date', () => {
      const assignments = [
        { id: 1, due_date: '2024-01-15' },
        { id: 2, due_date: '2024-01-10' },
        { id: 3, due_date: '2024-01-20' }
      ];

      const sorted = sortAssignmentsByDueDate(assignments);
      expect(sorted[0].id).toBe(2);
      expect(sorted[1].id).toBe(1);
      expect(sorted[2].id).toBe(3);
    });

    test('should not mutate original array', () => {
      const assignments = [{ id: 1, due_date: '2024-01-15' }];
      const original = JSON.stringify(assignments);
      
      sortAssignmentsByDueDate(assignments);
      expect(JSON.stringify(assignments)).toBe(original);
    });
  });
});
