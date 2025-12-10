import LightModeOutlinedIcon from '@mui/icons-material/LightModeOutlined'
import DarkModeOutlinedIcon from '@mui/icons-material/DarkModeOutlined'
import { IconButton, IconButtonProps, Tooltip } from '@mui/material'
import { useThemeContext } from '../../../context/ui/ThemeContext'

interface ThemeSwitcherButtonProps extends IconButtonProps {}

const ThemeSwitcherButton = ({ ...rest }: ThemeSwitcherButtonProps) => {
  const { themeMode, toggleTheme } = useThemeContext()
  const colorIcono =
    themeMode === 'light' ? (
      <LightModeOutlinedIcon color={'primary'} />
    ) : (
      <DarkModeOutlinedIcon color={'inherit'} />
    )
  return (
    <Tooltip
      title={
        themeMode === 'light'
          ? `Cambiar a modo oscuro.`
          : `Cambiar a modo claro.`
      }
    >
      <IconButton {...rest} onClick={toggleTheme}>
        {colorIcono}
      </IconButton>
    </Tooltip>
  )
}
export default ThemeSwitcherButton
