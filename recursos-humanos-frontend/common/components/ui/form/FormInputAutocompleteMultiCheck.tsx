import { HTMLAttributes, ReactNode } from 'react'
import TextField from '@mui/material/TextField'
import Autocomplete, {
  AutocompleteRenderOptionState,
} from '@mui/material/Autocomplete'
import { Checkbox, FormHelperText, Grid, Typography } from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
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
  bgcolor?: string
  noIcon?: boolean
  accion?: (
    event: React.SyntheticEvent<Element, Event>,
    newValue: optionType<string>[]
  ) => void
  loading: boolean
  options: optionType<any>[]
  labelVariant?: Variant
  filtro?: EmotionJSX.Element
  seleccionarMasDeUno?: boolean
  renderOption?:
    | ((
        props: HTMLAttributes<HTMLLIElement>,
        option: optionType<string>,
        state: AutocompleteRenderOptionState
      ) => ReactNode)
    | undefined
  inputLabel?: boolean
  onChangeCondicional?: (selectedValues: string[]) => void
}

export const FormInputAutocompleteMultiCheck = ({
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
  seleccionarMasDeUno = true,
  renderOption,
  inputLabel = true,
  onChangeCondicional,
}: FormInputAutocompleteSearchProps) => {
  const checkedIcon = <CheckBoxIcon fontSize="small" />
  const icon = <CheckBoxOutlineBlankIcon fontSize="small" />

  const Opcion = ({
    props,
    option,
    selected,
  }: {
    props: HTMLAttributes<HTMLLIElement>
    option: optionType<string>
    selected: boolean
  }) => {
    return (
      <li {...props}>
        <Checkbox
          icon={icon}
          checkedIcon={checkedIcon}
          style={{ marginRight: 8 }}
          checked={selected}
        />
        <Grid
          container
          spacing={0}
          direction="column"
          alignItems={'flex-start'}
        >
          <Typography
            fontWeight={option.data ? 600 : 500}
            variant={'subtitle2'}
          >
            {option.label}
          </Typography>
          {option.data && (
            <Typography variant={'subtitle2'} color={'text.secondary'}>
              {option.data}
            </Typography>
          )}
        </Grid>
      </li>
    )
  }

  return (
    <div>
      {inputLabel && (
        <Typography
          variant={labelVariant}
          sx={{ fontWeight: 'fontWeightMedium' }}
        >
          {label}
        </Typography>
      )}
      {filtro}
      <Controller
        name={name}
        defaultValue={[]}
        control={control}
        render={({ field, fieldState: { error } }) => {
          return (
            <Autocomplete
              multiple
              disableCloseOnSelect
              id={id}
              sx={{
                width: '100%',
                bgcolor: bgcolor,
              }}
              value={options?.filter((option) =>
                field.value?.includes(option.value)
              )}
              disabled={disabled}
              size={size}
              noOptionsText={'Sin opciones encontradas'}
              loadingText={'Cargando'}
              options={options}
              loading={loading}
              getOptionLabel={(option) => option.label}
              renderOption={
                renderOption
                  ? renderOption
                  : (props, option, { selected }) => (
                      <Opcion
                        key={option.key}
                        props={props}
                        option={option}
                        selected={selected}
                      />
                    )
              }
              filterOptions={(options, params) => {
                const filtered = options.filter((option) => {
                  return (
                    option.label
                      .toLowerCase()
                      .includes(params.inputValue.toLowerCase()) ||
                    (option.subLabel &&
                      option.subLabel
                        .toLowerCase()
                        .includes(params.inputValue.toLowerCase()))
                  )
                })
                return filtered
              }}
              renderInput={(params) => (
                <>
                  {' '}
                  <TextField
                    {...params}
                    error={!!error}
                    label={!inputLabel ? label : undefined}
                    placeholder={placeholder}
                    variant={variant}
                  />
                  {!!error && (
                    <FormHelperText error>{error?.message}</FormHelperText>
                  )}
                </>
              )}
              isOptionEqualToValue={(option, value) =>
                option.value === value.value
              }
              onChange={(event, newValue) => {
                if (accion) {
                  accion(event, newValue)
                }
                const validatedNewValue = newValue.map((value) => {
                  return value?.value
                })
                field.onChange(validatedNewValue)
                onChangeCondicional?.(validatedNewValue)
              }}
              getOptionDisabled={(option) => {
                if (seleccionarMasDeUno) {
                  return false
                }
                return field.value.length > 0 && field.value[0] !== option.value
              }}
            />
          )
        }}
        rules={rules}
      />
    </div>
  )
}
