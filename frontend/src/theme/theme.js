import { createTheme } from '@mui/material/styles';

const getTheme = (mode) => createTheme({
  palette: {
    mode,
    ...(mode === 'dark' ? {
      primary: { main: '#38BDF8', light: '#7DD3FC', dark: '#0284C7' }, // Professional Sky Blue
      secondary: { main: '#94A3B8', light: '#CBD5E1', dark: '#64748B' }, // Slate Gray
      background: { default: '#0B0F19', paper: '#1E293B' }, // Premium Dark slate
      success: { main: '#10B981' },
      error: { main: '#EF4444' },
      warning: { main: '#F59E0B' },
      info: { main: '#3B82F6' },
      text: { primary: '#F8FAFC', secondary: '#94A3B8' },
    } : {
      primary: { main: '#1E3A8A', light: '#3B82F6', dark: '#172554' }, // Deep Blue / Slate Blue
      secondary: { main: '#475569', light: '#64748B', dark: '#334155' }, // Slate Gray
      background: { default: '#F8FAFC', paper: '#FFFFFF' }, // Clean white canvas
      success: { main: '#059669' },
      error: { main: '#DC2626' },
      warning: { main: '#D97706' },
      info: { main: '#2563EB' },
      text: { primary: '#0F172A', secondary: '#475569' },
    }),
  },
  typography: {
    fontFamily: "'Inter', 'Segoe UI', -apple-system, sans-serif",
    h1: { fontWeight: 800, letterSpacing: '-0.025em' },
    h2: { fontWeight: 700, letterSpacing: '-0.02em' },
    h3: { fontWeight: 700 },
    h4: { fontWeight: 600 },
    h5: { fontWeight: 600 },
    h6: { fontWeight: 600 },
    button: { textTransform: 'none', fontWeight: 600 },
  },
  shape: { borderRadius: 12 },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          padding: '8px 20px',
          fontSize: '0.9rem',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        containedPrimary: ({ theme }) => ({
          backgroundColor: theme.palette.mode === 'dark' ? '#2563EB' : '#1E3A8A',
          color: '#FFFFFF',
          '&:hover': {
            backgroundColor: theme.palette.mode === 'dark' ? '#1D4ED8' : '#1E40AF',
          },
        }),
      },
    },
    MuiCard: {
      styleOverrides: {
        root: ({ theme }) => ({
          borderRadius: 12,
          border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#E2E8F0'}`,
          boxShadow: '0px 1px 3px rgba(0, 0, 0, 0.05), 0px 1px 2px rgba(0, 0, 0, 0.03)',
          transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
          backgroundImage: 'none',
          '&:hover': {
            borderColor: theme.palette.mode === 'dark' ? '#475569' : '#CBD5E1',
            boxShadow: '0px 4px 6px -1px rgba(0, 0, 0, 0.05), 0px 2px 4px -1px rgba(0, 0, 0, 0.03)',
          },
        }),
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: ({ theme }) => ({
          backgroundImage: 'none',
          border: `1px solid ${theme.palette.mode === 'dark' ? '#334155' : '#E2E8F0'}`,
          ...(theme.palette.mode === 'dark' && {
            backgroundColor: '#1E293B',
          }),
        }),
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 8,
            '& fieldset': {
              borderColor: 'inherit',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: { borderRadius: 6, fontWeight: 500 },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: ({ theme }) => ({
          backgroundColor: theme.palette.mode === 'dark' ? '#0F172A' : '#FFFFFF',
          borderRight: `1px solid ${theme.palette.mode === 'dark' ? '#1E293B' : '#E2E8F0'}`,
        }),
      },
    },
  },
});

export default getTheme;
