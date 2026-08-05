import React, { createContext, useContext, useState, useCallback } from 'react';

const AssignmentContext = createContext();

export const AssignmentProvider = ({ children }) => {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const addAssignments = useCallback((newAssignments) => {
    setAssignments(prev => {
      const combined = [...prev];
      newAssignments.forEach(newAssign => {
        const exists = combined.find(a => a.id === newAssign.id);
        if (!exists) {
          combined.push(newAssign);
        }
      });
      return combined;
    });
  }, []);

  const clearAssignments = useCallback(() => {
    setAssignments([]);
  }, []);

  const value = {
    assignments,
    loading,
    error,
    addAssignments,
    clearAssignments,
    setLoading,
    setError
  };

  return (
    <AssignmentContext.Provider value={value}>
      {children}
    </AssignmentContext.Provider>
  );
};

export const useAssignments = () => {
  const context = useContext(AssignmentContext);
  if (!context) {
    throw new Error('useAssignments must be used within AssignmentProvider');
  }
  return context;
};
