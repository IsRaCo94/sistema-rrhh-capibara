import { Control, Controller, FieldValues, Path } from 'react-hook-form'
import {
  Box,
  FormControlLabel,
  FormHelperText,
  InputLabel,
  Radio,
  RadioGroup,
} from '@mui/material'
import Typography from '@mui/material/Typography'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import { Variant } from '@mui/material/styles/createTypography'

type FormInputRadioProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  options: any[]
  rules?: RegisterOptions
  disabled?: boolean
  row?: boolean
  labelVariant?: Variant
}

export const FormInputRadio = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  options,
  rules,
  disabled,
  row,
  labelVariant = 'subtitle2',
}: FormInputRadioProps<T>) => (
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
      render={({ field: { onChange, value }, fieldState: { error } }) => (
        <>
          <RadioGroup
            value={value}
            onChange={onChange}
            id={id}
            name={name}
            row={row}
          >
            <Box
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                //justifyContent: 'space-between',
                gap: 1,
              }}
            >
              {options.map((singleOption, index) => (
                <FormControlLabel
                  key={index}
                  disabled={disabled}
                  value={singleOption.value}
                  label={
                    <Box>
                      <Typography variant={labelVariant}>
                        {singleOption.label}
                      </Typography>
                      {singleOption.subLabel && (
                        <Typography variant={labelVariant} color={'teal'}>
                          {singleOption.subLabel}
                        </Typography>
                      )}
                    </Box>
                  }
                  control={<Radio />}
                />
              ))}
            </Box>
          </RadioGroup>
          {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
        </>
      )}
      rules={rules}
    />
  </div>
)
