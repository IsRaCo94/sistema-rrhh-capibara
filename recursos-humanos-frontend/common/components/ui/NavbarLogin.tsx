import { AppBar, Toolbar } from '@mui/material'
import Box from '@mui/material/Box'
import ThemeSwitcherButton from './ThemeSwitcherButton'

export const NavbarLogin = () => {
  return (
    <>
      <AppBar
        position="fixed"
        sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
      >
        <Toolbar>
          <Box sx={{ flexGrow: 1 }} />
          <ThemeSwitcherButton />
        </Toolbar>
      </AppBar>
    </>
  )
}
