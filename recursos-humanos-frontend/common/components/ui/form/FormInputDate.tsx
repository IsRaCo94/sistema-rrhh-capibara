import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs'
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider'
import {
  Control,
  Controller,
  FieldValues,
  Path,
  PathValue,
} from 'react-hook-form'
import { DatePicker } from '@mui/x-date-pickers/DatePicker'
import {
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  TextField,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import esMX from 'dayjs/locale/es-mx'
import { validarFechaFormato } from '../../../utils/fechas'
import { Variant } from '@mui/material/styles/createTypography'
import { Dayjs } from 'dayjs'
import { InputProps as StandardInputProps } from '@mui/material/Input/Input'
import { InfoTooltip } from '../InfoTooltip'
import ClearIcon from '@mui/icons-material/Clear'

type FormDatePickerProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  format?: string
  disabled?: boolean
  disabledWeekend?: boolean
  rules?: RegisterOptions
  minDate?: Dayjs
  maxDate?: Dayjs
  bgcolor?: string
  labelVariant?: Variant
  onChange?: StandardInputProps['onChange']
  helper?: string
  inputLabel?: boolean
  defaultMes?: Dayjs
}

export const FormInputDate = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  size = 'small',
  format = 'DD/MM/YYYY',
  disabled,
  disabledWeekend = false,
  rules,
  minDate,
  maxDate,
  bgcolor,
  labelVariant = 'subtitle2',
  onChange,
  helper,
  inputLabel = true,
  defaultMes,
}: FormDatePickerProps<T>) => {
  const isWeekend = (date: Dayjs) => {
    const day = date.day()
    return disabledWeekend && (day === 0 || day === 6)
  }
  return (
    <div>
      {inputLabel && (
        <InputLabel htmlFor={id}>
          <Grid
            container
            display={'flex'}
            sx={{ flexDirection: 'row' }}
            justifyContent={'space-between'}
          >
            <Typography
              variant={labelVariant}
              sx={{ fontWeight: 'fontWeightMedium', color: 'text.secondary' }}
            >
              {label}
            </Typography>
            {helper && <InfoTooltip texto={helper} />}
          </Grid>
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale={esMX}>
            <DatePicker
              onChange={(value: any) => {
                if (onChange) {
                  onChange(value)
                }
                field.onChange(value)
              }}
              label={!inputLabel ? label : undefined}
              value={field.value}
              ref={field.ref}
              mask={'__/__/____'}
              minDate={minDate}
              maxDate={maxDate}
              inputFormat={format}
              disabled={disabled}
              shouldDisableDate={isWeekend}
              defaultCalendarMonth={defaultMes}
              renderInput={(params) => (
                <>
                  <TextField
                    id={id}
                    name={name}
                    sx={{ width: '100%', bgcolor: bgcolor }}
                    size={size}
                    {...params}
                    error={!!error}
                    InputProps={{
                      ...params.InputProps,
                      endAdornment: field.value ? (
                        <>
                          <IconButton
                            size="small"
                            color={'inherit'}
                            onClick={() => {
                              field.onChange(null)
                            }}
                            sx={{ marginRight: -1.8, paddingRight: 0 }}
                          >
                            <ClearIcon
                              sx={{
                                fontSize: 20,
                              }}
                            />
                          </IconButton>
                          {params.InputProps?.endAdornment}
                        </>
                      ) : (
                        params.InputProps?.endAdornment
                      ),
                    }}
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
              if (val && !validarFechaFormato(val, format)) {
                return 'La fecha no es válida'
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
