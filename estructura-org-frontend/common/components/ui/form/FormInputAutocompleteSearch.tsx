import { Fragment } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import CircularProgress from '@mui/material/CircularProgress'
import { FormHelperText, Typography } from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { InputProps as StandardInputProps } from '@mui/material/Input/Input'
import { Variant } from '@mui/material/styles/createTypography'
import { Controller, Path } from 'react-hook-form'
import { EmotionJSX } from '@emotion/react/types/jsx-namespace'

export interface optionType<T = Path<any>> {
  key: string | number
  value: string
  label: string
  subLabel?: string
  esEditable?: boolean
  data?: T
  disable?: boolean
}

export interface FormInputAutocompleteSearchProps {
  id: string
  name: string
  control: any
  label: string
  placeholder?: string
  size?: 'small' | 'medium'
  variant?: 'standard' | 'outlined' | 'filled'
  type?: 'password' | 'number' | 'search' | string | undefined
  rules?: RegisterOptions
  disabled?: boolean
  defaultValue: optionType
  onSelect: (value: optionType) => void
  onEnter?: () => VoidFunction
  onClear?: () => void
  onChange?: StandardInputProps['onChange']
  bgcolor?: string
  noIcon?: boolean
  loading: boolean
  options: optionType[]
  labelVariant?: Variant
  filtro?: EmotionJSX.Element
}

export const FormInputAutocompleteSearch = ({
  id,
  name,
  control,
  label,
  placeholder,
  size = 'small',
  variant = 'outlined',
  rules,
  disabled,
  onSelect,
  defaultValue,
  onClear,
  onChange,
  loading = false,
  options,
  bgcolor,
  labelVariant = 'subtitle2',
  filtro,
}: FormInputAutocompleteSearchProps) => {
  return (
    <div>
      {filtro}
      {
        <Typography
          variant={labelVariant}
          sx={{ fontWeight: 'fontWeightMedium' }}
        >
          {label}
        </Typography>
      }
      <Controller
        name={name}
        defaultValue={[]}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <Autocomplete
            id={id}
            sx={{
              width: '100%',
              bgcolor: bgcolor,
            }}
            disabled={disabled}
            size={size}
            noOptionsText={'Sin opciones encontradas'}
            loadingText={'Cargando'}
            options={options}
            value={defaultValue}
            loading={loading}
            getOptionLabel={(option) => option.label?.toString()}
            renderOption={(props, option) => (
              <li {...props}>
                <div>
                  <Typography variant="subtitle2">{option.label}</Typography>
                  <Typography variant="subtitle2" color="textSecondary">
                    {option.data}
                  </Typography>
                </div>
              </li>
            )}
            isOptionEqualToValue={(option, value) => {
              if (value.key === '') return true
              return option.key === value.key
            }}
            renderInput={(params) => (
              <>
                <TextField
                  {...params}
                  error={!!error}
                  placeholder={placeholder}
                  variant={variant}
                  onChange={(event) => {
                    if (event.target.value === '') {
                      if (onClear) onClear()
                    } else {
                      if (onChange) onChange(event)
                      // field.onChange(event.target.value)
                    }
                  }}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <Fragment>
                        {loading ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </Fragment>
                    ),
                  }}
                />
                {!!error && (
                  <FormHelperText error>{error?.message}</FormHelperText>
                )}
              </>
            )}
            onChange={(event, newValue) => {
              if (newValue) {
                field.onChange(newValue.value)
                onSelect(newValue)
              } else {
                if (onClear) onClear()
                field.onChange(undefined)
              }
            }}
          />
        )}
        rules={rules}
      />
    </div>
  )
}
