import {
  Control,
  Controller,
  FieldValues,
  Path,
  PathValue,
} from 'react-hook-form'
import {
  Box,
  Chip,
  FormControl,
  FormHelperText,
  Grid,
  IconButton,
  InputLabel,
  ListItemText,
  MenuItem,
  Select,
  SelectChangeEvent,
  Typography,
} from '@mui/material'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import ClearOutlined from '@mui/icons-material/ClearOutlined'
import React from 'react'
import { Variant } from '@mui/material/styles/createTypography'
import { InfoTooltip } from '../InfoTooltip'

export interface optionType<T = Path<any>> {
  key: string | number
  value: string
  label: string
  subLabel?: string
  esEditable?: boolean
  data?: T
  disable?: boolean
}

type FormInputDropdownProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  rules?: RegisterOptions
  disabled?: boolean
  onChange?: (event: SelectChangeEvent) => void
  onClear?: () => void
  bgcolor?: string
  options: optionType<any>[]
  labelVariant?: Variant
  textoToolTip?: string
  inputLabel?: boolean
  placeholder?: string
  segundoLabel?: string
  textoChip?: string
}

export const FormInputDropdown = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  size = 'small',
  rules,
  disabled,
  onChange,
  options,
  onClear,
  bgcolor,
  labelVariant = 'subtitle2',
  textoToolTip,
  inputLabel = true,
  segundoLabel,
  textoChip,
}: FormInputDropdownProps<T>) => {
  const generateSelectOptions = () => {
    return options.map((option) => {
      return (
        <MenuItem key={option.key} value={option.value}>
          <ListItemText
            primary={
              <Typography variant={labelVariant}>{option.label}</Typography>
            }
            secondary={
              option.data ? (
                <Typography variant={'subtitle2'} color={'text.secondary'}>
                  {option.data}
                </Typography>
              ) : undefined
            }
          />
        </MenuItem>
      )
    })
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
            <Box display={'flex'}>
              <Typography
                variant={labelVariant}
                sx={{
                  pb: 1,
                  fontWeight: 'fontWeightMedium',
                  color: 'text.secondary',
                  display: 'flex',
                  direction: 'row',
                }}
              >
                {label}
              </Typography>
              {segundoLabel && (
                <Typography
                  variant={labelVariant}
                  sx={{
                    pb: 1,
                    fontWeight: 'fontWeightMedium',
                    color: 'text.secondary',
                    display: 'flex',
                    direction: 'row',
                    ml: 1,
                  }}
                >
                  {segundoLabel}
                </Typography>
              )}
              {textoChip && (
                <Chip
                  label={textoChip.toUpperCase()}
                  size="small"
                  color="info"
                  variant="filled"
                  sx={{ marginLeft: '10px' }}
                />
              )}
            </Box>
            {textoToolTip && <InfoTooltip texto={textoToolTip} />}
          </Grid>
        </InputLabel>
      )}
      <Controller
        name={name}
        control={control}
        render={({ field, fieldState: { error } }) => (
          <FormControl fullWidth size={size} sx={{ mt: inputLabel ? 0 : 1 }}>
            {!inputLabel && <InputLabel id={'input-label'}>{label}</InputLabel>}
            <Select
              labelId="input-label"
              id={id}
              name={name}
              label={!inputLabel ? label : undefined}
              sx={{
                width: '100%',
                bgcolor: bgcolor,
                '& .MuiSelect-iconOutlined': {
                  display: field.value && onClear ? 'none' : '',
                },
                '&.Mui-focused .MuiIconButton-root': { color: 'primary.main' },
              }}
              error={!!error}
              disabled={disabled}
              onChange={(event) => {
                if (onChange) {
                  onChange(event)
                }
                field.onChange(event)
              }}
              inputRef={field.ref}
              value={field.value}
              endAdornment={
                field.value && onClear ? (
                  <IconButton
                    sx={{ display: field.value ? '' : 'none' }}
                    onClick={() => {
                      if (onClear) {
                        onClear()
                      }
                    }}
                    color={'primary'}
                  >
                    <ClearOutlined />
                  </IconButton>
                ) : undefined
              }
            >
              {generateSelectOptions()}
            </Select>
            {!!error && <FormHelperText error>{error?.message}</FormHelperText>}
          </FormControl>
        )}
        defaultValue={'' as PathValue<T, Path<T>>}
        rules={rules}
      />
    </div>
  )
}
