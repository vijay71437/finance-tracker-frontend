import { useState } from 'react';
import {
  Box, Drawer, List, ListItem, ListItemButton, ListItemIcon, ListItemText,
  Typography, Avatar, Divider, IconButton, Tooltip, useMediaQuery, useTheme,
} from '@mui/material';
import { useLocation, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { alpha } from '@mui/material/styles';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccountBalanceWalletIcon from '@mui/icons-material/AccountBalanceWallet';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';
import DonutLargeIcon from '@mui/icons-material/DonutLarge';
import LogoutIcon from '@mui/icons-material/Logout';
import MenuIcon from '@mui/icons-material/Menu';
import ChevronLeftIcon from '@mui/icons-material/ChevronLeft';
import { logoutUser, selectUser } from '../../store/slices/authSlice';

const DRAWER_WIDTH = 240;
const COLLAPSED_WIDTH = 72;

const NAV_ITEMS = [
  { label: 'Dashboard', icon: DashboardIcon, path: '/dashboard' },
  { label: 'Accounts', icon: AccountBalanceWalletIcon, path: '/accounts' },
  { label: 'Transactions', icon: SwapHorizIcon, path: '/transactions' },
  { label: 'Budgets', icon: DonutLargeIcon, path: '/budgets' },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const user = useSelector(selectUser);
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));

  const width = collapsed ? COLLAPSED_WIDTH : DRAWER_WIDTH;

  const handleLogout = () => dispatch(logoutUser());

  const drawerContent = (
    <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* Logo */}
      <Box sx={{
        px: collapsed ? 1.5 : 2.5, py: 2.5,
        display: 'flex', alignItems: 'center', justifyContent: collapsed ? 'center' : 'space-between',
      }}>
        {!collapsed && (
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: 2,
              background: 'linear-gradient(135deg, #00D4AA, #7C6AF5)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 16,
            }}>💰</Box>
            <Typography variant="h6" sx={{ fontWeight: 700, letterSpacing: '-0.02em' }}>
              FinTrack
            </Typography>
          </Box>
        )}
        {collapsed && (
          <Box sx={{
            width: 32, height: 32, borderRadius: 2,
            background: 'linear-gradient(135deg, #00D4AA, #7C6AF5)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 16,
          }}>💰</Box>
        )}
        {!isMobile && (
          <IconButton size="small" onClick={() => setCollapsed(!collapsed)}
            sx={{ color: 'text.secondary', '&:hover': { color: 'text.primary' } }}>
            {collapsed ? <MenuIcon fontSize="small" /> : <ChevronLeftIcon fontSize="small" />}
          </IconButton>
        )}
      </Box>

      <Divider sx={{ borderColor: 'divider', mx: collapsed ? 1 : 2 }} />

      {/* Nav items */}
      <List sx={{ px: collapsed ? 1 : 1.5, py: 2, flex: 1 }}>
        {NAV_ITEMS.map(({ label, icon: Icon, path }) => {
          const active = location.pathname === path || location.pathname.startsWith(path + '/');
          return (
            <ListItem key={path} disablePadding sx={{ mb: 0.5 }}>
              <Tooltip title={collapsed ? label : ''} placement="right">
                <ListItemButton
                  selected={active}
                  onClick={() => navigate(path)}
                  sx={{ borderRadius: 2, px: collapsed ? 1.5 : 1.5, minHeight: 44 }}
                >
                  <ListItemIcon sx={{
                    minWidth: collapsed ? 0 : 36,
                    color: active ? 'primary.main' : 'text.secondary',
                    justifyContent: 'center',
                  }}>
                    <Icon fontSize="small" />
                  </ListItemIcon>
                  {!collapsed && (
                    <ListItemText
                      primary={label}
                      primaryTypographyProps={{
                        fontSize: '0.9rem', fontWeight: active ? 600 : 400,
                        color: active ? 'primary.main' : 'text.primary',
                      }}
                    />
                  )}
                </ListItemButton>
              </Tooltip>
            </ListItem>
          );
        })}
      </List>

      <Divider sx={{ borderColor: 'divider', mx: collapsed ? 1 : 2 }} />

      {/* User + Logout */}
      <Box sx={{ p: collapsed ? 1.5 : 2 }}>
        {!collapsed && (
          <Box sx={{
            display: 'flex', alignItems: 'center', gap: 1.5,
            p: 1.5, borderRadius: 2,
            background: alpha('#fff', 0.04), mb: 1,
          }}>
            <Avatar sx={{ width: 32, height: 32, background: 'linear-gradient(135deg, #00D4AA, #7C6AF5)', fontSize: 13 }}>
              {user?.fullName?.[0] || 'U'}
            </Avatar>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 600, lineHeight: 1.2 }} noWrap>
                {user?.fullName || 'User'}
              </Typography>
              <Typography variant="caption" sx={{ color: 'text.secondary' }} noWrap>
                {user?.email || ''}
              </Typography>
            </Box>
          </Box>
        )}
        <Tooltip title={collapsed ? 'Logout' : ''} placement="right">
          <ListItemButton onClick={handleLogout} sx={{
            borderRadius: 2, px: collapsed ? 1.5 : 1.5,
            color: 'text.secondary', '&:hover': { color: '#FF5C6C', background: alpha('#FF5C6C', 0.06) },
          }}>
            <ListItemIcon sx={{ minWidth: collapsed ? 0 : 36, color: 'inherit', justifyContent: 'center' }}>
              <LogoutIcon fontSize="small" />
            </ListItemIcon>
            {!collapsed && (
              <ListItemText primary="Logout" primaryTypographyProps={{ fontSize: '0.9rem' }} />
            )}
          </ListItemButton>
        </Tooltip>
      </Box>
    </Box>
  );

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      sx={{
        width,
        flexShrink: 0,
        '& .MuiDrawer-paper': { width, boxSizing: 'border-box', transition: 'width 0.2s ease' },
      }}
    >
      {drawerContent}
    </Drawer>
  );
}
