import { Control, Controller, FieldValues, Path } from 'react-hook-form'
import { Checkbox, FormControlLabel, FormLabel, Grid } from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { InputProps as StandardInputProps } from '@mui/material/Input/Input'
import { ChangeEvent } from 'react'
import { InfoTooltip } from '../InfoTooltip'

export interface multiOptionType {
  key: string
  value: string
  label: string
}

type FormInputMultiCheckboxProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  rules?: RegisterOptions
  disabled?: boolean
  textoToolTip?: string
  onChange?: StandardInputProps['onChange']
}

export const FormInputCheckbox = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  size = 'small',
  rules,
  disabled = false,
  onChange,
  textoToolTip,
}: FormInputMultiCheckboxProps<T>) => {
  return (
    <div>
      <Grid
        container
        display={'flex'}
        sx={{ flexDirection: 'row' }}
        justifyContent={'space-between'}
      >
        <FormLabel component="legend">{}</FormLabel>
        <Grid alignContent={'left'}>
          {textoToolTip && <InfoTooltip texto={textoToolTip} />}
        </Grid>
      </Grid>
      <FormControlLabel
        control={
          <Controller
            name={name}
            control={control}
            render={({ field }) => (
              <Checkbox
                id={id}
                size={size}
                disabled={disabled}
                checked={field.value}
                {...field}
                onChange={(value: ChangeEvent<HTMLInputElement>) => {
                  if (onChange) {
                    onChange(value)
                  }
                  field.onChange(value.target.checked)
                }}
              />
            )}
            rules={rules}
          />
        }
        label={label}
        disabled={disabled}
      />
    </div>
  )
}
