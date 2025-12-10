import { createTheme } from '@mui/material'
import { Roboto } from 'next/font/google'

const RobotoFont = Roboto({
  subsets: ['latin'],
  weight: ['300', '400', '500', '700'],
  display: 'swap',
})

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F2F4F6',
      paper: '#Fff',
    },
    primary: {
      main: '#392b58',
    },
    secondary: {
      main: '#555F71',
    },
    error: {
      main: '#F44336',
      dark: '#D32F2F',
    },
    info: {
      main: '#2196F3',
      '50': '#E3F2FD',
      '100': '#BBDEFB',
      '200': '#90CAF9',
      '300': '#64B5F6',
      '400': '#42A5F5',
      '500': '#2196F3',
      '600': '#1E88E5',
      '700': '#1976D2',
      '800': '#1565C0',
      '900': '#0D47A1',
    },
    success: {
      main: '#4CAF50',
      dark: '#388E3C',
    },
    warning: {
      main: '#FF9800',
      dark: '#F57C00',
    },
    text: {
      primary: '#333333',
      secondary: '#555555',
    },
    divider: '#bfbfbf',
  },
  typography: {
    fontFamily: RobotoFont.style.fontFamily,
  },
  components: {
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        colorPrimary: {
          backgroundColor: '#FBFBFB',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          '&:focus': {
            outline: '2px solid #392B58',
            outlineOffset: '2px',
          },
          '&:active': {
            transform: 'scale(0.95)',
          },
          textTransform: 'none',
          fontWeight: '400',
          borderRadius: '6px',
          transition: 'all 0.3s ease',
          '&:hover': {
            backgroundColor: '#392B58',
            transform: 'scale(1.05)',
            color: '#FBFBFB',
          },
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: 'none',
          },
        },
        outlined: {
          border: '1px solid',
          '&:hover': {
            border: '1px solid',
          },
        },
      },
    },
    MuiDrawer: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FBFBFB',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiTextField: {
      defaultProps: {
        variant: 'outlined',
        margin: 'dense',
        size: 'small',
      },
    },
    MuiDialog: {
      defaultProps: {
        PaperProps: {
          sx: {
            backgroundColor: '#FFFFFF',
          },
        },
      },
    },
    MuiIcon: {
      styleOverrides: {
        fontSizeInherit: () => ({
          fontSize: 'inherit !important',
        }),
        fontSizeSmall: ({ theme }) => ({
          fontSize: `${theme.typography.pxToRem(20)} !important`,
        }),
        fontSizeLarge: ({ theme }) => ({
          fontSize: `${theme.typography.pxToRem(36)} !important`,
        }),
      },
    },
    MuiTab: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiTabs: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
  },
})
