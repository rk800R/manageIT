import React from 'react';
import { Box } from '@mui/material';
import Navbar from '../components/Navbar';

const MainLayout = ({ children }) => {
  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Box component="main" sx={{ pt: 2, pb: 4 }}>
        {children}
      </Box>
    </Box>
  );
};

export default MainLayout;
