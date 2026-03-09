import { createTheme, alpha } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#00D4AA',
      light: '#33DDBB',
      dark: '#00A882',
      contrastText: '#0A0F1E',
    },
    secondary: {
      main: '#7C6AF5',
      light: '#9B8CF7',
      dark: '#5A48D3',
    },
    error: { main: '#FF5C6C' },
    warning: { main: '#FFB547' },
    success: { main: '#00D4AA' },
    background: {
      default: '#070B14',
      paper: '#0D1526',
    },
    divider: 'rgba(255,255,255,0.06)',
    text: {
      primary: '#E8EDF5',
      secondary: '#7A8AAA',
    },
  },
  typography: {
    fontFamily: '"DM Sans", sans-serif',
    h1: { fontWeight: 700, letterSpacing: '-0.03em' },
    h2: { fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontWeight: 600, letterSpacing: '-0.02em' },
    h4: { fontWeight: 600, letterSpacing: '-0.01em' },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    subtitle1: { fontWeight: 500 },
    body1: { fontSize: '0.9375rem' },
    body2: { fontSize: '0.875rem' },
    caption: { fontSize: '0.75rem', letterSpacing: '0.04em' },
    overline: { fontSize: '0.6875rem', letterSpacing: '0.1em', fontWeight: 600 },
    button: { fontWeight: 600, letterSpacing: '0.02em' },
    mono: { fontFamily: '"DM Mono", monospace', fontSize: '0.875rem' },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        body: {
          background: '#070B14',
          scrollbarWidth: 'thin',
          scrollbarColor: '#1A2540 transparent',
          '&::-webkit-scrollbar': { width: 6 },
          '&::-webkit-scrollbar-track': { background: 'transparent' },
          '&::-webkit-scrollbar-thumb': { background: '#1A2540', borderRadius: 3 },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.9375rem',
          padding: '10px 20px',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': { boxShadow: '0 0 20px rgba(0,212,170,0.3)' },
        },
        outlined: {
          borderColor: 'rgba(255,255,255,0.12)',
          '&:hover': { borderColor: '#00D4AA', background: alpha('#00D4AA', 0.06) },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          background: '#0D1526',
          border: '1px solid rgba(255,255,255,0.06)',
          borderRadius: 16,
          boxShadow: 'none',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          background: '#0D1526',
          border: '1px solid rgba(255,255,255,0.06)',
        },
      },
    },
    MuiTextField: {
      defaultProps: { variant: 'outlined', size: 'small' },
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 10,
            background: alpha('#fff', 0.03),
            '& fieldset': { borderColor: 'rgba(255,255,255,0.1)' },
            '&:hover fieldset': { borderColor: 'rgba(255,255,255,0.2)' },
            '&.Mui-focused fieldset': { borderColor: '#00D4AA' },
          },
        },
      },
    },
    MuiSelect: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          background: alpha('#fff', 0.03),
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 8, fontWeight: 500 },
      },
    },
    MuiTableHead: {
      styleOverrides: {
        root: {
          '& .MuiTableCell-head': {
            background: '#070B14',
            color: '#7A8AAA',
            fontSize: '0.75rem',
            fontWeight: 600,
            letterSpacing: '0.08em',
            textTransform: 'uppercase',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
          },
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        root: {
          borderBottom: '1px solid rgba(255,255,255,0.04)',
          padding: '14px 16px',
        },
      },
    },
    MuiLinearProgress: {
      styleOverrides: {
        root: { borderRadius: 4, background: 'rgba(255,255,255,0.06)' },
        bar: { borderRadius: 4 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          background: '#0A0F1E',
          border: 'none',
          borderRight: '1px solid rgba(255,255,255,0.06)',
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          borderRadius: 10,
          marginBottom: 2,
          '&.Mui-selected': {
            background: alpha('#00D4AA', 0.12),
            color: '#00D4AA',
            '&:hover': { background: alpha('#00D4AA', 0.16) },
          },
          '&:hover': { background: alpha('#fff', 0.04) },
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          background: '#0D1526',
          border: '1px solid rgba(255,255,255,0.08)',
          borderRadius: 20,
        },
      },
    },
    MuiTooltip: {
      styleOverrides: {
        tooltip: {
          background: '#1A2540',
          fontSize: '0.8125rem',
          borderRadius: 8,
          padding: '8px 12px',
        },
      },
    },
  },
});

export default theme;
