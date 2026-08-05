import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ThemeProvider, createTheme, CssBaseline } from '@mui/material';
import { AuthProvider } from './context/AuthContext';
import { AssignmentProvider } from './context/AssignmentContext';
import Login from './components/Login';
import AssignmentList from './components/AssignmentList';
import CalendarView from './components/CalendarView';
import Navbar from './components/Navbar';
import './App.css';

const theme = createTheme({
  palette: {
    primary: {
      main: '#1976d2',
    },
    secondary: {
      main: '#dc004e',
    },
  },
  typography: {
    fontFamily: [
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

function App() {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Router>
        <AuthProvider>
          <AssignmentProvider>
            <Navbar />
            <Routes>
              <Route path="/" element={<AssignmentList />} />
              <Route path="/login" element={<Login />} />
              <Route path="/calendar" element={<CalendarView />} />
            </Routes>
          </AssignmentProvider>
        </AuthProvider>
      </Router>
    </ThemeProvider>
  );
}

export default App;