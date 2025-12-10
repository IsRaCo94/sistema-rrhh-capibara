import BackupTableIcon from '@mui/icons-material/BackupTable'
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown'
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf'
import TableViewIcon from '@mui/icons-material/TableView'
import Button from '@mui/material/Button'
import ClickAwayListener from '@mui/material/ClickAwayListener'
import Grow from '@mui/material/Grow'
import MenuItem from '@mui/material/MenuItem'
import MenuList from '@mui/material/MenuList'
import Paper from '@mui/material/Paper'
import Popper from '@mui/material/Popper'
import {
  Dispatch,
  SetStateAction,
  SyntheticEvent,
  useRef,
  useState,
} from 'react'

export default function BotonDescargarReporte({
  obtenerTipoArchivo,
  disabled,
}: {
  obtenerTipoArchivo: Dispatch<SetStateAction<string | undefined>>
  disabled: boolean
}) {
  const [open, setOpen] = useState(false)
  const anchorRef = useRef<HTMLButtonElement>(null)

  const handleToggle = () => {
    setOpen((prevOpen) => !prevOpen)
  }

  const handleClose = (event: Event | SyntheticEvent) => {
    if (
      anchorRef.current &&
      anchorRef.current.contains(event.target as HTMLElement)
    ) {
      return
    }

    setOpen(false)
  }

  const handleTipoArchivo = (tipoArchivo: string) => {
    obtenerTipoArchivo(tipoArchivo)
    setOpen(false)
  }

  return (
    <div>
      <Button
        ref={anchorRef}
        id="composition-button"
        aria-controls={open ? 'composition-menu' : undefined}
        aria-expanded={open ? 'true' : undefined}
        aria-haspopup="true"
        onClick={handleToggle}
        variant="contained"
        color="secondary"
        disabled={disabled}
        sx={{ boxShadow: 2 }}
        endIcon={<KeyboardArrowDownIcon />}
      >
        Descargar
      </Button>
      <Popper
        open={open}
        anchorEl={anchorRef.current}
        role={undefined}
        placement="bottom-end"
        transition
        disablePortal
      >
        {({ TransitionProps, placement }) => (
          <Grow
            {...TransitionProps}
            style={{
              transformOrigin:
                placement === 'bottom-start' ? 'left top' : 'left bottom',
            }}
          >
            <Paper
              sx={{
                borderRadius: '4px',
              }}
            >
              <ClickAwayListener onClickAway={handleClose}>
                <MenuList
                  autoFocusItem={open}
                  id="composition-menu"
                  aria-labelledby="composition-button"
                  sx={{
                    minWidth: '110px',
                    padding: '8px 0',
                    '& .MuiMenuItem-root': {
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                    },
                    '& .MuiSvgIcon-root': {
                      fontSize: '18px',
                    },
                  }}
                >
                  <MenuItem
                    onClick={() => handleTipoArchivo('pdf')}
                    disableRipple
                  >
                    <PictureAsPdfIcon />
                    .PDF
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleTipoArchivo('ods')}
                    disableRipple
                  >
                    <BackupTableIcon />
                    .ODS
                  </MenuItem>
                  <MenuItem
                    onClick={() => handleTipoArchivo('csv')}
                    disableRipple
                  >
                    <TableViewIcon />
                    .CSV
                  </MenuItem>
                </MenuList>
              </ClickAwayListener>
            </Paper>
          </Grow>
        )}
      </Popper>
    </div>
  )
}
