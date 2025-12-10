import React from 'react'
import Button from '@mui/material/Button'
import Dialog from '@mui/material/Dialog'
import DialogActions from '@mui/material/DialogActions'
import DialogContent from '@mui/material/DialogContent'
import DialogContentText from '@mui/material/DialogContentText'
import DialogTitle from '@mui/material/DialogTitle'
import { useAlerts } from '@/common/hooks'
import ContentCopyIcon from '@mui/icons-material/ContentCopy'
import { Box, IconButton, Tooltip, Typography } from '@mui/material'

interface propsToken {
  open: boolean
  token: string
  cerrarModal: () => void
}
export default function ModalToken({ open, token, cerrarModal }: propsToken) {
  const { Alerta } = useAlerts()
  const handleClose = () => {
    cerrarModal()
  }

  const copiarToken = async () => {
    if (token) {
      try {
        await navigator.clipboard.writeText(token)
        Alerta({
          mensaje: `Token copiado al portapapeles.`,
          variant: 'success',
        })
      } catch (err) {
        Alerta({ mensaje: `No se pudo copiar el token.`, variant: 'error' })
      }
    }
  }

  return (
    <React.Fragment>
      <Dialog open={open} onClose={handleClose}>
        <DialogTitle>Visualizar Token</DialogTitle>
        <DialogContent>
          <DialogContentText>
            <Typography variant="subtitle2">
              Este token te permitirá tener acceso a los servicios del sistema
              Wara.
            </Typography>
          </DialogContentText>

          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              backgroundColor: '#f5f5f5',
              borderRadius: 2,
              p: 2,
              border: '1px solid #ddd',
              overflowX: 'auto',
              mt: 2,
            }}
          >
            <Typography
              variant="body2"
              sx={{
                flexGrow: 1,
                fontFamily: 'monospace',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
              }}
            >
              {token}
            </Typography>
            <Tooltip title="Copiar token">
              <IconButton onClick={() => copiarToken()} color="primary">
                <ContentCopyIcon />
              </IconButton>
            </Tooltip>
          </Box>
        </DialogContent>
        <DialogActions sx={{ mx: 1, my: 1, justifyContent: 'flex-start' }}>
          <Button onClick={handleClose} variant="text" sx={{ boxShadow: 2 }}>
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>
    </React.Fragment>
  )
}
