import { ChangeEvent, useEffect, useState } from 'react'
import { Control, Path, useController, FieldValues } from 'react-hook-form'
import {
  Avatar,
  Badge,
  Box,
  Fab,
  Input,
  InputLabel,
  SxProps,
  Tooltip,
  Typography,
} from '@mui/material'
import { FileUpload } from '@mui/icons-material'
import { Variant } from '@mui/material/styles/createTypography'
import { useAlerts } from '@/common/hooks'

type FormInputAvatarProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  labelVariant?: Variant
  sxStyles?: SxProps
  tamanioMaximo: number
  TiposPemitidos: string[]
}

export const FormInputAvatar = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  labelVariant = 'subtitle2',
  sxStyles = {},
  tamanioMaximo = 1,
  TiposPemitidos,
}: FormInputAvatarProps<T>) => {
  const { Alerta } = useAlerts()
  const [selectedAvatar, setSelectedAvatar] = useState<File | null>(null)
  const { field } = useController({ name, control })
  const handleAvatarChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files
    if (files && files[0]) {
      if (files[0].size / (1024 * 1024) > tamanioMaximo) {
        Alerta({
          mensaje: `Solo se permite archivos de ${tamanioMaximo}MB como máximo`,
          variant: 'error',
        })
        return
      }
      if (
        TiposPemitidos.length > 0 &&
        !TiposPemitidos.includes(files[0].type)
      ) {
        Alerta({
          mensaje: `Solo se permiten archivos tipo ${TiposPemitidos}`,
          variant: 'error',
        })
        return
      }
      field.onChange(files[0])
      setSelectedAvatar(files[0])
    }
  }

  useEffect(() => {
    if (field.value) {
      // para cargar archivos existentes
      setSelectedAvatar(field.value)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <Box
      id={id}
      display={'flex'}
      flexDirection={'column'}
      gap={1}
      alignItems={'center'}
    >
      <InputLabel htmlFor={id}>
        <Typography
          variant={labelVariant}
          sx={{ color: 'text.primary' }}
          mr={1}
        >
          {label}
        </Typography>
      </InputLabel>
      <label>
        <Badge
          overlap="circular"
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
          badgeContent={
            <Tooltip title="Subir imagen">
              <Fab component={'span'} color="primary" size="small">
                <FileUpload />
              </Fab>
            </Tooltip>
          }
        >
          <Avatar
            alt="Avatar"
            src={selectedAvatar ? URL.createObjectURL(selectedAvatar) : ''}
            sx={{ width: 170, height: 170, ...sxStyles }}
          />
          <Input
            type="file"
            name={name}
            onChange={handleAvatarChange}
            // accept="image/*"
            style={{ display: 'none' }}
          />
        </Badge>
      </label>
    </Box>
  )
}
