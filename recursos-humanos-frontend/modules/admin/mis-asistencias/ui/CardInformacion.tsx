import { Icono } from '@/common/components/ui'
import {
  Avatar,
  Box,
  Card,
  Popover,
  Skeleton,
  Stack,
  Typography,
} from '@mui/material'
import { ReactNode, useState } from 'react'

export interface CardInformacionProps {
  titulo: string
  cantidadOdias: number | string
  icono: string
  colorIcono: string
  colorFondoIcono: string
  labelHoras?: string
  lableMinutos?: string
  isLoading?: boolean
  mostrarDivider?: boolean
  descripcion?: string
  popover?: boolean
  contenidoPopover?: ReactNode
  minimizar?: boolean
}

const CardInformacion = ({
  titulo,
  cantidadOdias,
  icono,
  colorIcono,
  colorFondoIcono,
  labelHoras,
  lableMinutos,
  isLoading = false,
  descripcion,
  popover,
  contenidoPopover,
  minimizar = false,
}: CardInformacionProps) => {
  const [anchorEl, setAnchorEl] = useState<HTMLDivElement | null>(null)

  const handlePopoverOpen = (event: React.MouseEvent<HTMLDivElement>) => {
    setAnchorEl(event.currentTarget)
  }

  const handlePopoverClose = () => {
    setAnchorEl(null)
  }

  const open = Boolean(anchorEl)
  return (
    <>
      <Card
        sx={{
          px: minimizar
            ? 1
            : {
                xs: 1,
                sm: 1,
                md: 1,
                lg: 1,
                xl: 2,
                xxl: 2,
              },
          py: minimizar
            ? 1
            : {
                xs: 1,
                sm: 1,
                md: 1,
                lg: 1,
                xl: 2,
                xxl: 2,
              },
          borderRadius: 3,
          boxShadow: 2,
        }}
      >
        <Stack
          direction={'row'}
          spacing={{
            xs: 1,
            sm: 1,
            md: 1,
            lg: 1,
            xl: 1.5,
            xxl: 2,
          }}
          sx={{
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          {isLoading ? (
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                width: '100%',
                height: '100%',
              }}
            >
              <Skeleton variant="circular" width={53} height={53} />
            </Box>
          ) : (
            <Avatar
              sx={{
                backgroundColor: colorFondoIcono,
                width: minimizar
                  ? 30
                  : {
                      xs: 43,
                      sm: 43,
                      md: 43,
                      lg: 43,
                      xl: 53,
                      xxl: 53,
                    },
                height: minimizar
                  ? 30
                  : {
                      xs: 43,
                      sm: 43,
                      md: 43,
                      lg: 43,
                      xl: 53,
                      xxl: 53,
                    },
              }}
              onMouseEnter={handlePopoverOpen}
              onMouseLeave={handlePopoverClose}
              aria-owns={open ? 'mouse-over-popover' : undefined}
              aria-haspopup="true"
            >
              <Icono
                fontSize={minimizar ? 'small' : 'large'}
                sx={{
                  color: colorIcono,
                }}
              >
                {icono}
              </Icono>
            </Avatar>
          )}
          <Stack justifyContent={'center'} alignItems={'center'}>
            {isLoading ? (
              <Skeleton variant="text" width={50} />
            ) : (
              <Typography
                component="h2"
                variant="h4"
                color="textPrimary"
                fontWeight="bold"
                sx={{
                  fontSize: minimizar
                    ? '20px'
                    : {
                        xs: '24px',
                        sm: '24px',
                        md: '26px',
                        lg: '26px',
                        xl: '32px',
                        xxl: '32px',
                      },
                }}
              >
                {cantidadOdias}
              </Typography>
            )}

            {descripcion &&
              (isLoading ? (
                <Skeleton variant="text" width={50} />
              ) : (
                !minimizar && (
                  <Typography
                    variant="subtitle2"
                    color="textSecondary"
                    sx={{
                      fontSize: {
                        xs: '12px',
                        sm: '12px',
                        md: '14px',
                        lg: '14px',
                        xl: '16px',
                        xxl: '16px',
                      },
                    }}
                  >
                    {descripcion}
                  </Typography>
                )
              ))}
          </Stack>
          {!minimizar && (labelHoras || lableMinutos) && (
            <Stack justifyContent={'center'} alignItems={'center'}>
              {labelHoras && (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    color="textPrimary"
                    sx={{
                      fontSize: {
                        xs: '10px',
                        sm: '10px',
                        md: '12px',
                        lg: '14px',
                        xl: '16px',
                        xxl: '18px',
                      },
                    }}
                  >
                    {labelHoras}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{
                      fontSize: {
                        xs: '10px',
                        sm: '10px',
                        md: '12px',
                        lg: '14px',
                        xl: '16px',
                        xxl: '18px',
                      },
                    }}
                  >
                    h
                  </Typography>
                </Box>
              )}
              {lableMinutos && (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    color="textPrimary"
                    sx={{
                      fontSize: {
                        xs: '10px',
                        sm: '10px',
                        md: '12px',
                        lg: '14px',
                        xl: '16px',
                        xxl: '18px',
                      },
                    }}
                  >
                    {lableMinutos}
                  </Typography>
                  <Typography
                    variant="subtitle2"
                    color="text.secondary"
                    sx={{
                      fontSize: {
                        xs: '10px',
                        sm: '10px',
                        md: '12px',
                        lg: '14px',
                        xl: '16px',
                        xxl: '18px',
                      },
                    }}
                  >
                    m
                  </Typography>
                </Box>
              )}
            </Stack>
          )}
        </Stack>
        {!minimizar && (
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              pt: 1,
            }}
          >
            {isLoading ? (
              <Skeleton variant="text" width={60} />
            ) : (
              <Typography
                variant="h6"
                color="textPrimary"
                sx={{
                  fontSize: {
                    xs: '14px',
                    sm: '14px',
                    md: '16px',
                    lg: '16px',
                    xl: '18px',
                    xxl: '18px',
                  },
                }}
              >
                {titulo}
              </Typography>
            )}
          </Box>
        )}
      </Card>
      {popover && (
        <Popover
          id="mouse-over-popover"
          sx={{
            pointerEvents: 'none',
          }}
          open={open}
          anchorEl={anchorEl}
          anchorOrigin={{
            vertical: 'bottom',
            horizontal: 'left',
          }}
          onClose={handlePopoverClose}
          disableRestoreFocus
        >
          <Box
            sx={{
              p: 1,
              maxWidth: 300,
            }}
          >
            {contenidoPopover}
          </Box>
        </Popover>
      )}
    </>
  )
}
export default CardInformacion
