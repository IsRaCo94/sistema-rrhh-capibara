import React, { ReactNode } from 'react'
import { Card, CardContent, Checkbox, Grid, Typography } from '@mui/material'

import { CriterioOrdenType } from '../../types/ordenTypes'

interface ContenidoTablaHijo {
  contenido: Array<ReactNode>
  contenidoHijo: Array<ContenidoTablaHijo>
}

interface ContenidoCardLista {
  index: number
  columnas: Array<CriterioOrdenType>
  contenidoFila: ContenidoTablaHijo
  color?: string
  child?: ReactNode
  seleccionable?: boolean
  indicesSeleccionados?: Array<boolean>
  handleChange?: (event: React.ChangeEvent<HTMLInputElement>) => void
}

export const ContenidoCardListaMobile = ({
  index,
  columnas,
  contenidoFila,
  color,
  child,
  seleccionable,
  indicesSeleccionados,
  handleChange,
}: ContenidoCardLista) => {
  let indexColumns = 0
  return (
    <>
      <Card // en lugar de CardActionArea para no usar hover en movil
        sx={{
          borderRadius: 3,
          mb: 2,
        }}
        key={`row-id-${index}`}
      >
        <Card
          key={`celda-id-${index}`}
          sx={{
            borderRadius: 3,
            bgcolor: color,
            border: '1px solid #cccccc',
          }}
        >
          <CardContent sx={{ '&:last-child': { pb: 1 } }}>
            <Grid
              key={`grid-id-${index}`}
              container
              direction="row"
              paddingTop={'5px'}
              paddingBottom={'0px'}
              justifyContent="space-between"
              alignItems="flex-start"
              spacing={1}
            >
              {seleccionable && (
                <React.Fragment>
                  <Grid key={`Grid-id-${index}-seleccionar`} item xs={4}>
                    <Typography color="text.secondary" variant={'subtitle2'}>
                      {'Seleccionar'}
                    </Typography>
                  </Grid>
                  <Grid key={`Grid-id-${index}-check`} item xs={8}>
                    {indicesSeleccionados &&
                      indicesSeleccionados.length > index && (
                        <Checkbox
                          checked={indicesSeleccionados[index]}
                          onChange={handleChange}
                          name={`${index}`}
                          sx={{ padding: 0 }}
                        />
                      )}
                  </Grid>
                </React.Fragment>
              )}
              {contenidoFila.contenido.map((contenido, indexContenido) => {
                const currentIndex = indexColumns++
                return (
                  <React.Fragment key={`contenido-${indexContenido}`}>
                    <Grid
                      item
                      key={`Grid-id1-${index}-${indexContenido}`}
                      xs={4}
                    >
                      <Typography color="text.secondary" variant={'subtitle2'}>
                        {columnas[currentIndex].nombre}
                      </Typography>
                    </Grid>
                    <Grid
                      item
                      key={`Grid-id2-${index}-${indexContenido}`}
                      xs={8}
                    >
                      {contenido}
                    </Grid>
                  </React.Fragment>
                )
              })}
            </Grid>
            {child ? child : ''}
          </CardContent>
        </Card>
      </Card>
    </>
  )
}
