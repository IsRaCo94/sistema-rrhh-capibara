import { createTheme } from '@mui/material'
import { Poppins } from 'next/font/google'

const poppins = Poppins({
  subsets: ['latin'],
  style: ['normal'],
  weight: ['100', '200', '300', '400', '500', '600', '700', '800', '900'],
  display: 'swap',
})

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    background: {
      default: '#121212',
      paper: '#1E1E1E',
    },
    primary: {
      main: '#00C853',
      '50': '#e3f7e7',
      '100': '#bdecc4',
      '200': '#8fdf9e',
      '300': '#57d374',
      '400': '#00c853',
      '500': '#00bd2f',
      '600': '#00ad24',
      '700': '#009b15',
      '800': '#008a00',
      '900': '#006a00',
      A100: '#bdecc4',
      A200: '#8fdf9e',
      A400: '#00c853',
      A700: '#009b15',
      contrastText: '#fff',
      // main: '#36A895',
      // main: '#1CA04A',
      // main: '#009688',
      // #4CAF50
      // #00C853
    },
    secondary: {
      main: '#607D8B',
    },
    error: {
      main: '#FF5252',
      dark: '#D32F2F',
    },
    warning: {
      main: '#FFC107',
      '50': '#fff8e1',
      '100': '#ffecb3',
      '200': '#ffe082',
      '300': '#ffd54f',
      '400': '#ffca28',
      '500': '#ffc107',
      '600': '#ffb300',
      '700': '#ffa000',
      '800': '#ff8f00',
      '900': '#ff6f00',
      A100: '#FFE082',
      A200: '#FFD54F',
      A400: '#FFCA28',
      A700: '#FFA000',
      dark: '#FF8C00',
      light: '#FFEB3B',
    },
    info: {
      main: '#03A9F4',
      dark: '#0288D1',
      '50': '#e1f5fe',
      '100': '#b3e5fc',
      '200': '#81d4fa',
      '300': '#4fc3f7',
      '400': '#29b6f6',
      '500': '#03a9f4',
      '600': '#039be5',
      '700': '#0288d1',
      '800': '#0277bd',
      '900': '#01579b',
      A100: '#82B1FF',
      A200: '#448AFF',
      A400: '#2979FF',
      A700: '#2962FF',
      light: '#4FC3F7',
    },
    success: {
      main: '#4CAF50',
      dark: '#388E3C',
    },
    text: {
      primary: '#E0E0E0',
      secondary: '#B0B0B0',
    },
    divider: '#424242',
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
          backgroundColor: '#1E1E1E',
        },
      },
    },
    MuiTableCell: {
      styleOverrides: {
        head: {
          color: '#E0E0E0',
          fontSize: '0.75rem',
          borderBottom: '1px solid #3f3f3f',
        },
        body: {
          borderBottom: '1px solid #3f3f3f',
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
        contained: {
          color: '#000000',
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
          backgroundColor: '#1E1E1E',
          borderRight: 'none',
        },
      },
    },
    MuiCard: {
      defaultProps: {
        elevation: 0,
      },
      styleOverrides: {
        root: {
          backgroundColor: '#1E1E1E',
          boxShadow: '0px 1px 3px hsla(0, 0%, 0%, 0.2)',
          border: '1px solid #282828',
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
            backgroundColor: '#212121',
            backgroundImage: 'none',
            boxShadow:
              '0px 4px 6px rgba(0, 0, 0, 0.7), 0px 5px 15px rgba(0, 0, 0, 0.1)',
            borderRadius: 3,
            border: '1px solid #282828',
          },
        },
      },
    },
    MuiDialogContent: {
      styleOverrides: {
        dividers: {
          borderColor: '#3f3f3f',
        },
      },
    },
    MuiMenu: {
      styleOverrides: {
        paper: {
          backgroundColor: '#1E1E1E',
          backgroundImage: 'none',
          boxShadow: '0px 4px 6px hsla(0, 0%, 0%, 0.1)',
          border: '1px solid #282828',
          borderRadius: 5,
        },
      },
    },
    MuiListItemButton: {
      styleOverrides: {
        root: {
          '&.Mui-selected': {
            color: '#FFFFFF',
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
  },
})
