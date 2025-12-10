import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  Control,
  Controller,
  FieldValues,
  Path,
  PathValue,
} from 'react-hook-form'
import { TimePicker } from '@mui/x-date-pickers/TimePicker'
import {
  FormHelperText,
  InputLabel,
  TextField,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import esMX from 'dayjs/locale/es-mx'
import { Variant } from '@mui/material/styles/createTypography'
import { validarHoraFormato } from '../../../utils/horas'
import dayjs from 'dayjs'

type FormTimePickerProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  format?: string
  disabled?: boolean
  rules?: RegisterOptions
  bgcolor?: string
  labelVariant?: Variant
  intervaloMinutos?: number
  horaMinima?: string
  horaMaxima?: string
}

export const FormInputTime = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  size = 'small',
  format = 'HH:mm',
  disabled,
  rules,
  bgcolor,
  labelVariant = 'subtitle2',
  intervaloMinutos,
  horaMinima,
  horaMaxima,
}: FormTimePickerProps<T>) => {
  const convertirHora = (hora?: string) => {
    if (hora) {
      const arrayHoras = hora.split(':')
      return dayjs().set('hour', +arrayHoras[0]).set('minutes', +arrayHoras[1])
    }
    return ''
  }
  return (
    <div>
      <InputLabel htmlFor={id}>
        <Typography
          variant={labelVariant}
          sx={{ fontWeight: 'fontWeightMedium', color: 'text.primary' }}
        >
          {label}
        </Typography>
      </InputLabel>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={esMX}>
            <TimePicker
              onChange={field.onChange}
              value={field.value}
              ref={field.ref}
              mask={'__:__'}
              inputFormat={format}
              disabled={disabled}
              minutesStep={intervaloMinutos}
              minTime={convertirHora(horaMinima)}
              maxTime={convertirHora(horaMaxima)}
              ampm={false}
              renderInput={(params) => (
                <>
                  <TextField
                    id={id}
                    name={name}
                    sx={{ width: '100%', bgcolor: bgcolor }}
                    size={size}
                    {...params}
                    error={!!error}
                  />
                  {!!error && (
                    <FormHelperText error>{error?.message}</FormHelperText>
                  )}
                </>
              )}
            />
          </LocalizationProvider>
        )}
        rules={{
          ...{
            validate: (val?: string) => {
              if (val && !validarHoraFormato(val, format)) {
                return 'La hora no es válida. Por favor ingrese una hora en formato "HH:mm".'
              }
            },
          },
          ...rules,
        }}
        defaultValue={'' as PathValue<T, Path<T>>}
      />
    </div>
  )
}
