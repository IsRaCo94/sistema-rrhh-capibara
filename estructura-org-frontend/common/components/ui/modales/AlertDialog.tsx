import {
  Breakpoint,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
  Typography,
} from '@mui/material'
import { FC, PropsWithChildren } from 'react'
import { TransitionZoom } from './Animations'
import { PortalProps } from '@mui/base/Portal'

interface Props {
  isOpen: boolean
  titulo: string
  texto: string
  disablePortal?: PortalProps['disablePortal']
  disableScrollLock?: boolean
  maxWidth?: Breakpoint
  secondaryText?: string
}

export const AlertDialog: FC<PropsWithChildren<Props>> = ({
  isOpen,
  titulo,
  texto,
  children,
  disablePortal,
  disableScrollLock,
  maxWidth,
  secondaryText,
}) => {
  return (
    <Dialog
      open={isOpen}
      TransitionComponent={TransitionZoom}
      disablePortal={disablePortal}
      disableScrollLock={disableScrollLock}
      fullWidth
      maxWidth={maxWidth ? maxWidth : 'xs'}
    >
      <DialogTitle sx={{ m: 1, p: 2 }} variant="subtitle1" fontWeight={600}>
        {titulo}
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          <Typography variant={'subtitle2'} mb={2}>
            {secondaryText}
          </Typography>
          <Typography variant={'subtitle2'}>{texto}</Typography>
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
