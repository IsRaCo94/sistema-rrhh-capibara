import { Control, Controller, FieldValues, Path } from 'react-hook-form'
import {
  alpha,
  Box,
  Card,
  CardContent,
  FormControl,
  FormHelperText,
  Grid,
  useTheme,
} from '@mui/material'
import Typography from '@mui/material/Typography'
import { RegisterOptions } from 'react-hook-form/dist/types/validator'
import React from 'react'
import { Variant } from '@mui/material/styles/createTypography'
import { Icono } from '../Icono'
import Image from 'next/legacy/image'
import { InfoTooltip } from '../InfoTooltip'

type FormInputRadioProps<T extends FieldValues> = {
  id: string
  name: Path<T>
  control: Control<T, object>
  label: string
  size?: 'small' | 'medium'
  options: {
    value: string
    label: string
    descripcion?: string
    icon?: React.ReactNode
    srcImage?: string
  }[]
  rules?: RegisterOptions
  disabled?: boolean
  labelVariant?: Variant
  onChangeInput?: (value: any) => void
  textoAyuda?: string
}

export const FormInputRadioIcon = <T extends FieldValues>({
  id,
  name,
  control,
  label,
  options,
  rules,
  disabled,
  labelVariant = 'subtitle2',
  onChangeInput,
  textoAyuda,
}: FormInputRadioProps<T>) => {
  const theme = useTheme()

  return (
    <div>
      <FormControl component="fieldset">
        <Grid
          item
          xs={12}
          sm={12}
          md={12}
          sx={{ textAlign: 'center', marginBottom: '15px' }}
        >
          <Grid container direction={'row'} spacing={1}>
            <Grid item>
              <Typography
                variant={labelVariant}
                sx={{ fontWeight: 'fontWeightMedium' }}
              >
                {label}
              </Typography>
            </Grid>
            {textoAyuda && (
              <Grid item>
                <InfoTooltip texto={textoAyuda}></InfoTooltip>
              </Grid>
            )}
          </Grid>
        </Grid>
        <Controller
          name={name}
          control={control}
          render={({ field: { onChange, value }, fieldState: { error } }) => (
            <>
              <Grid container id={id} direction={'row'} alignItems="stretch">
                {options.map((singleOption, index) => (
                  <Grid
                    item
                    xs={6}
                    sm={6}
                    md={options.length >= 5 ? 2 : 6}
                    key={`${index}-radio`}
                  >
                    <Card
                      key={index}
                      onClick={() => {
                        if (disabled) return
                        onChangeInput && onChangeInput(singleOption.value)
                        onChange(singleOption.value)
                      }}
                      sx={{
                        '&:hover': {
                          cursor: 'pointer',
                          backgroundColor:
                            value !== singleOption.value
                              ? alpha(theme.palette.primary.main, 0.05)
                              : '',
                        },
                        cursor: 'pointer',
                        height: 'auto',
                        paddingBottom: '0px',
                        margin: '0 8px',
                        borderRadius: '8px',
                        border:
                          value === singleOption.value
                            ? `2px solid ${theme.palette.primary.main}`
                            : `2px solid ${theme.palette.divider}`,
                        minHeight: '140px',
                        background:
                          value === singleOption.value
                            ? alpha(theme.palette.primary.main, 0.1)
                            : 'none',
                      }}
                    >
                      <CardContent
                        sx={{
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          spacing: 100,
                          justifyContent: 'center',
                        }}
                      >
                        {singleOption.icon && (
                          <Icono fontSize="large">{singleOption.icon}</Icono>
                        )}
                        {singleOption.srcImage && (
                          <Image
                            id="logo"
                            src={singleOption.srcImage}
                            alt={'Logo'}
                            width="100"
                            height="100"
                            layout="intrinsic"
                            objectFit="contain"
                            style={{
                              fill: `${theme.palette.primary.main}`,
                            }}
                          />
                        )}
                        <Typography
                          sx={{ marginTop: '20px', textAlign: 'center' }}
                          variant="h6"
                          color={'primary'}
                        >
                          {singleOption.label}
                        </Typography>
                      </CardContent>
                    </Card>
                    {singleOption.descripcion && (
                      <Box
                        sx={{ fontSize: '12px', margin: '10px 9px auto 9px' }}
                        display={'flex'}
                        textAlign={'start'}
                        flexDirection={'column'}
                      >
                        {singleOption.descripcion
                          .split('\n')
                          .map((line, lineIndex) => (
                            <Typography key={lineIndex} variant="subtitle2">
                              {line}&nbsp;
                            </Typography>
                          ))}
                      </Box>
                    )}
                  </Grid>
                ))}
              </Grid>
              {!!error && (
                <FormHelperText error>{error?.message}</FormHelperText>
              )}
            </>
          )}
          rules={rules}
        />
      </FormControl>
    </div>
  )
}
