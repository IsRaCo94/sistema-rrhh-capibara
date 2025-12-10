import {
  Table,
  TableContainer,
  TableHead,
  TableRow,
  TableCell,
  TableBody,
  Typography,
  Grid,
} from '@mui/material'
import { ReactNode } from 'react'

interface TablaSimpleType {
  cabeceras: Array<string>
  datos: Array<Array<ReactNode>>
}

export const TablaSimple = ({ cabeceras, datos }: TablaSimpleType) => {
  return (
    <>
      <TableContainer>
        <Table sx={{ minWidth: 650 }} size="small">
          <TableHead>
            <TableRow>
              {datos.length > 0 &&
                cabeceras.map((cabecera, index) => (
                  <TableCell key={index}>{cabecera}</TableCell>
                ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {datos.length > 0 ? (
              datos.map((row, index) => (
                <TableRow key={index}>
                  {Object.keys(row).map((key: any) => (
                    <TableCell key={key}>{row[key]}</TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <>
                <TableRow>
                  <TableCell>
                    <Grid
                      container
                      spacing={0}
                      direction="column"
                      alignItems="center"
                      justifyContent="center"
                      justifyItems={'center'}
                    >
                      <Grid item xs={3} xl={4}>
                        <Typography
                          variant={'subtitle2'}
                          noWrap={true}
                          alignItems={'center'}
                        >
                          {`Sin registros`}
                        </Typography>
                      </Grid>
                    </Grid>
                  </TableCell>
                </TableRow>
              </>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </>
  )
}
