'use client'
import { Box, Card, Grid, Tab, Tabs, Typography } from '@mui/material'
import { RolType } from '../usuarios/types/usuariosCRUDTypes'
import { useState } from 'react'
import { GeneradorTokenForm } from './GenerarToken'
import TokensGenerados from './tokensGenerados'

interface ScreenTokenProps {
  arroyRoles: RolType[]
}

export const ScreenToken = ({ arroyRoles }: ScreenTokenProps) => {
  const [value, setValue] = useState(0) // Tabs usa índice numérico

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue)
  }

  return (
    <Grid
      container
      direction="row"
      justifyContent="center"
      alignItems="center"
      sx={{ mb: 2 }}
    >
      <Grid
        item
        xs={12}
        container
        direction="row"
        sx={{
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <Typography fontWeight={500} variant="h5" sx={{ mb: 3 }}>
          Generación de Token
        </Typography>
      </Grid>

      {/* Tabs */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'flex-start',
          width: '100%',
          mb: 2,
        }}
      >
        <Tabs
          value={value}
          onChange={handleChange}
          aria-label="nav tabs example"
          orientation="horizontal"
          sx={{ borderBottom: 1, borderBottomColor: 'divider' }}
        >
          <Tab
            label="Generar token"
            sx={{
              transition: 'background-color 1s linear',
            }}
          />
          <Tab
            label="Tokens generados"
            sx={{
              transition: 'background-color 1s linear',
            }}
          />
        </Tabs>
      </Box>

      {/* Paneles de contenido */}
      {value === 0 && (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            p: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <GeneradorTokenForm arroyRoles={arroyRoles} />
        </Box>
      )}

      {value === 1 && (
        <Box
          sx={{
            width: '100%',
            height: '100%',
            p: 0,
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <Grid item xs={12}>
            <Card sx={{ borderRadius: 5, p: 2, width: '100%' }}>
              <TokensGenerados />
            </Card>
          </Grid>
        </Box>
      )}
    </Grid>
  )
}
