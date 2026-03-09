import { Box } from '@mui/material';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';

export default function AppLayout() {
  return (
    <Box sx={{ display: 'flex', minHeight: '100vh', background: 'background.default' }}>
      <Sidebar />
      <Box component="main" sx={{
        flex: 1,
        minWidth: 0,
        overflow: 'auto',
        p: { xs: 2, sm: 3, md: 4 },
      }}>
        <Outlet />
      </Box>
    </Box>
  );
}
