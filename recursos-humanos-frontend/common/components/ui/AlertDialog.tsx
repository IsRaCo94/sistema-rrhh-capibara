import {
  // Alert,
  Breakpoint,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from '@mui/material'
import { FC, PropsWithChildren, ReactNode } from 'react'
import { TransitionZoom } from './Animations'

interface Props {
  isOpen: boolean
  titulo: string
  texto: string
  secondary?: string
  maxWidth?: Breakpoint
  contenido?: ReactNode
}

export const AlertDialog: FC<PropsWithChildren<Props>> = ({
  isOpen,
  titulo,
  texto,
  children,
  maxWidth,
  contenido,
  secondary,
}) => {
  return (
    <Dialog
      open={isOpen}
      TransitionComponent={TransitionZoom}
      fullWidth
      maxWidth={maxWidth ? maxWidth : 'xs'}
    >
      <DialogTitle
        sx={{
          px: 2,
        }}
        variant="subtitle1"
        fontWeight={600}
      >
        {titulo}
      </DialogTitle>
      <DialogContent
        sx={{
          px: 2,
        }}
      >
        <DialogContentText>
          <Typography variant={'subtitle2'} mb={2}>
            {secondary}
          </Typography>
          <Typography variant={'subtitle2'}>{texto}</Typography>
          {/* {secondary && (
            <Alert severity="warning" sx={{ marginTop: 1, px: 2 }}>
              <Typography variant="subtitle2">{secondary} </Typography>
            </Alert>
          )} */}
          {contenido}
        </DialogContentText>
      </DialogContent>
      <DialogActions
        sx={{
          m: 1,
        }}
      >
        {children}
      </DialogActions>
    </Dialog>
  )
}
