import { Fragment } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete from '@mui/material/Autocomplete'
import { Checkbox, FormHelperText, Typography } from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { InputProps as StandardInputProps } from '@mui/material/Input/Input'
import { Variant } from '@mui/material/styles/createTypography'
import { Controller } from 'react-hook-form'
import { optionType } from './FormInputDropdown'
import { EmotionJSX } from '@emotion/react/types/jsx-namespace'
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank'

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
  onEnter?: () => VoidFunction
  onClear?: () => void
  onChange?: StandardInputProps['onChange']
  bgcolor?: string
  noIcon?: boolean
  accion: (
    event: React.SyntheticEvent<Element, Event>,
    newValue: optionType<string>[]
  ) => void
  loading: boolean
  options: optionType[]
  labelVariant?: Variant
  filtro?: EmotionJSX.Element
}

export const FormInputAutocompleteSearchCheck = ({
  id,
  name,
  control,
  label,
  placeholder,
  size = 'small',
  variant = 'outlined',
  rules,
  disabled,
  accion,
  loading = false,
  options,
  bgcolor,
  labelVariant = 'subtitle2',
  filtro,
}: FormInputAutocompleteSearchProps) => {
  const checkedIcon = <CheckBoxIcon fontSize="small" />
  const icon = <CheckBoxOutlineBlankIcon fontSize="small" />

  return (
    <div>
      {
        <Typography
          variant={labelVariant}
          sx={{ fontWeight: 'fontWeightMedium' }}
        >
          {label}
        </Typography>
      }
      {filtro}
      <Controller
        name={name}
        defaultValue={[]}
        control={control}
        render={({ fieldState: { error } }) => (
          <Autocomplete
            multiple
            disableCloseOnSelect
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
            loading={loading}
            renderOption={(props, option, { selected }) => (
              <li {...props}>
                <Checkbox
                  icon={icon}
                  checkedIcon={checkedIcon}
                  style={{ marginRight: 8 }}
                  checked={selected}
                />
                {option.label}
              </li>
            )}
            renderInput={(params) => (
              <>
                {' '}
                <TextField
                  {...params}
                  error={!!error}
                  placeholder={placeholder}
                  variant={variant}
                />
                {!!error && (
                  <FormHelperText error>{error?.message}</FormHelperText>
                )}
              </>
            )}
            onChange={(event, newValue) => accion(event, newValue)}
          />
        )}
        rules={rules}
      />
    </div>
  )
}
