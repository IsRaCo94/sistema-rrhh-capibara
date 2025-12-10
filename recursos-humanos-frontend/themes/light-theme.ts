import { createTheme } from '@mui/material'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  subsets: ['latin'],
  style: ['normal'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    background: {
      default: '#F0F2F5',
      paper: '#FFFFFF',
    },
    primary: {
      main: '#2d6a4f',
      // main: '#3B7955',
      // main: '#2C6E49',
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
    fontFamily: poppins.style.fontFamily,
  },
  components: {
    MuiAppBar: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        colorPrimary: {
          backgroundColor: '#FFFFFF',
        },
      },
    },
    MuiButton: {
      defaultProps: {
        disableElevation: true,
      },
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },
    MuiDrawer: {
      defaultProps: {
        variant: 'permanent',
        anchor: 'left',
      },
      styleOverrides: {
        paper: {
          backgroundColor: '#FFFFFF',
          borderRight: 'none',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: '#555555',
          fontSize: '0.75rem',
          fontWeight: 600,
          borderBottom: '1px solid #bfbfbf',
        },
        body: {
          borderBottom: '1px solid #bfbfbf',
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
      styleOverrides: {
        root: {
          backgroundColor: '#FFFFFF',
          borderColor: '#bfbfbf',
          '&:hover': {
            borderColor: '#333333',
          },
        },
      },
    },
    MuiDialog: {
      defaultProps: {
        PaperProps: {
          sx: {
            backgroundColor: '#FFFFFF',
            backgroundImage: 'none',
            boxShadow: '0px 4px 6px hsla(0, 0%, 0%, 0.1)',
            borderRadius: 3,
            border: '1px solid #c6c6c6',
          },
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        dividers: {
          borderColor: '#E5E7EB',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#FFFFFF',
          boxShadow: '0px 4px 6px hsla(0, 0%, 0%, 0.1)',
          border: '1px solid #E5E7EB',
          borderRadius: 5,
        },
        root: {
          borderRadius: 5,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&:hover': {
            backgroundColor: '#f5f5f5',
          },
          '&.Mui-selected': {
            color: '#036868',
            backgroundColor: '#f5f5f5',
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
    MuiSelect: {
      styleOverrides: {
        select: {
          backgroundColor: '#FFFFFF',
        },
      },
    },
  },
})
