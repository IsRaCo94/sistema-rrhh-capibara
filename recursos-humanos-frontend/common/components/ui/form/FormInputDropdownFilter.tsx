import {
  Control,
  Controller,
  FieldValues,
  Path,
  PathValue,
  UseFormSetValue,
} from 'react-hook-form'
import {
  Autocomplete,
  AutocompleteRenderOptionState,
  FormHelperText,
  InputLabel,
  TextField,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { Variant } from '@mui/material/styles/createTypography'
import { optionType } from './FormInputDropdown'
import { HTMLAttributes, ReactNode } from 'react'

type FormInputDropdownFilterProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  setValue: UseFormSetValue<T>
  label: string
  size?: 'small' | 'medium'
  rules?: RegisterOptions
  disabled?: boolean
  onChange?: Function
  onClear?: () => void
  bgcolor?: string
  options: optionType<any>[]
  labelVariant?: Variant
  information?: string
  renderOption?:
    | ((
        props: HTMLAttributes<HTMLLIElement>,
        option: optionType<string>,
        state: AutocompleteRenderOptionState
      ) => ReactNode)
    | undefined
}

export const FormInputDropdownFilter = <T extends FieldValues>({
  id,
  name,
  control,
  setValue,
  label,
  size = 'small',
  rules,
  disabled,
  onChange,
  options,
  onClear,
  bgcolor,
  labelVariant = 'subtitle2',
  information = '',
  renderOption,
}: FormInputDropdownFilterProps<T>) => {
  function actualizarData(elementKey?: string | number): void {
    const atributoDelControl: Path<T>[] = id.split('.') as Path<T>[]
    if (atributoDelControl.length === 1) return
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const field = options.find((option) => {
      const value = eval(`option.data.${atributoDelControl[1]}`)
      return value === elementKey
    })
    if (field) {
      setValue(atributoDelControl[0], field.data as PathValue<T, Path<T>>)
    }
  }
  return (
    <div>
      <InputLabel htmlFor={id}>
        <Typography
          variant={labelVariant}
          sx={{ fontWeight: 'fontWeightMedium', color: 'text.secondary' }}
        >
          {label}
        </Typography>
      </InputLabel>
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => {
          return (
            <>
              <Autocomplete
                options={options}
                id={id}
                sx={{
                  width: '100%',
                  bgcolor: bgcolor,
                  '& .MuiSelect-iconOutlined': {
                    display: field.value && onClear ? 'none' : '',
                  },
                  '&.Mui-focused .MuiIconButton-root': {
                    color: 'primary.main',
                  },
                }}
                size={size}
                disabled={disabled}
                onChange={(event, newValue) => {
                  const value = newValue?.value
                  if (onChange) onChange(event, value)
                  actualizarData(value)
                  field.onChange(value)
                }}
                value={
                  options.find((option) => option.value === field.value) || null
                }
                getOptionLabel={(option: optionType) => {
                  return option.label
                }}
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
                isOptionEqualToValue={(option, value) => {
                  return option.value === value.value
                }}
                renderInput={(params) => (
                  <TextField
                    name={name}
                    error={!!error}
                    inputRef={field.ref}
                    {...params}
                    variant="outlined"
                  />
                )}
                renderOption={renderOption}
              />
              {!!error && (
                <FormHelperText error>{error?.message}</FormHelperText>
              )}
              {information !== '' && (
                <FormHelperText style={{ color: '#255ea6' }}>
                  {information}
                </FormHelperText>
              )}
            </>
          )
        }}
        defaultValue={'' as PathValue<T, Path<T>>}
        rules={rules}
      />
    </div>
  )
}
