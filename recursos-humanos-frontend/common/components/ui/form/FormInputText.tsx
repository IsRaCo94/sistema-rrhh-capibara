import TextField from '@mui/material/TextField'
import {
  Control,
  Controller,
  FieldValues,
  Path,
  PathValue,
} from 'react-hook-form'
import Typography from '@mui/material/Typography'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { InputProps as StandardInputProps } from '@mui/material/Input/Input'
import {
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
} from '@mui/material'
import ClearOutlined from '@mui/icons-material/ClearOutlined'
import { Variant } from '@mui/material/styles/createTypography'
import { InputHTMLAttributes, useState } from 'react'
import Visibility from '@mui/icons-material/Visibility'
import VisibilityOff from '@mui/icons-material/VisibilityOff'
import { InputBaseProps } from '@mui/material/InputBase'
import { InfoTooltip } from '../InfoTooltip'

type FormInputTextProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  type?: InputHTMLAttributes<unknown>['type']
  rules?: RegisterOptions
  disabled?: boolean
  onChange?: StandardInputProps['onChange']
  inputProps?: InputBaseProps['inputProps']
  InputProps?: InputBaseProps
  onEnter?: () => void
  onClear?: () => void
  variant?: 'standard' | 'outlined' | 'filled'
  rows?: number
  multiline?: boolean
  bgcolor?: string
  labelVariant?: Variant
  textoToolTip?: string
  placeholder?: string
  color?: string
}

export const FormInputText = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  size = 'small',
  type,
  rules,
  placeholder,
  disabled,
  onChange,
  inputProps,
  InputProps,
  onEnter,
  onClear,
  variant,
  rows,
  multiline = false,
  bgcolor,
  labelVariant = 'subtitle2',
  textoToolTip,
  color,
}: FormInputTextProps<T>) => {
  const [showPassword, setShowPassword] = useState(false)
  const handleClickShowPassword = () => setShowPassword(!showPassword)
  const handleMouseDownPassword = () => setShowPassword(!showPassword)

  const inputBorderStyles = color
    ? {
        '& .MuiOutlinedInput-root': {
          backgroundColor: '#fff',
          color: '#000',
          '& fieldset': {
            borderColor: '#ccc',
          },
          '&:hover fieldset': {
            borderColor: '#aaa',
          },
          '&.Mui-focused fieldset': {
            borderColor: '#1976d2',
          },
          '&.Mui-error fieldset': {
            borderColor: '#d32f2f',
          },
        },
        '& .MuiInputBase-input': {
          color: '#000',
        },
        '& .MuiFormLabel-root': {
          color: '#000',
        },
        '& .MuiFormLabel-root.Mui-focused': {
          color: '#1976d2',
        },
      }
    : {}
  return (
    <div>
      <InputLabel htmlFor={id}>
        <Grid
          container
          display={'flex'}
          sx={{ flexDirection: 'row' }}
          justifyContent={'space-between'}
        >
          <Typography
            variant={labelVariant}
            sx={{
              fontWeight: 'fontWeightMedium',
              color: { color },
              display: 'flex',
              direction: 'row',
            }}
          >
            {label}
          </Typography>
          {textoToolTip && <InfoTooltip texto={textoToolTip} />}
        </Grid>
      </InputLabel>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <>
            <TextField
              sx={{
                width: '100%',
                bgcolor: bgcolor,
                ...inputBorderStyles,
              }}
              id={id}
              name={name}
              variant={variant}
              size={size}
              error={!!error}
              rows={rows}
              placeholder={placeholder}
              multiline={multiline}
              type={showPassword ? 'text' : type}
              onChange={(event) => {
                if (onChange) onChange(event)
                field.onChange(event)
              }}
              inputRef={field.ref}
              onKeyUp={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  if (onEnter) {
                    onEnter()
                  }
                }
              }}
              value={field.value}
              disabled={disabled}
              inputProps={inputProps}
              InputProps={{
                endAdornment:
                  field.value && onClear ? (
                    <IconButton
                      size="small"
                      color={'primary'}
                      onClick={() => {
                        if (onClear) {
                          onClear()
                        }
                      }}
                    >
                      <ClearOutlined />
                    </IconButton>
                  ) : type == 'password' ? (
                    <InputAdornment position="end">
                      <IconButton
                        onClick={handleClickShowPassword}
                        onMouseDown={handleMouseDownPassword}
                        sx={{ color: color ? 'gray' : 'primary.main' }}
                      >
                        {showPassword ? <Visibility /> : <VisibilityOff />}
                      </IconButton>
                    </InputAdornment>
                  ) : undefined,
                ...InputProps,
              }}
            />
            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          </>
        )}
        defaultValue={'' as PathValue<T, Path<T>>}
        rules={rules}
      />
    </div>
  )
}
