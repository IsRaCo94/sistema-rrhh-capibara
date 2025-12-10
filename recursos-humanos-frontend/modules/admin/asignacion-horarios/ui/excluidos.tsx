import {
  Button,
  Checkbox,
  Grid,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
} from '@mui/material'
import {
  Area,
  UsuarioSeleccionado,
} from '../types/designacionHorariosCRUDTypes'
import { useState } from 'react'

export interface DetalleType {
  area: Area | undefined
  usuarios?: UsuarioSeleccionado[] | undefined
  excluidos: number[]
  accionCancelar: () => void
  accionGuardar: (a: number[]) => void
}
export const Excluidos = ({
  area,
  usuarios,
  excluidos,
  accionGuardar,
  accionCancelar,
}: DetalleType) => {
  const [selected, setSelected] = useState<number[]>(excluidos)
  function createData(id: string, name: string) {
    return { id, name }
  }

  const rows = [createData('0', 'Sin Registros')]

  if (area && area.puestos) {
    rows.pop() &&
      area?.puestos.forEach((puesto) => {
        puesto.asignacionesPuestos.forEach((asignacion) => {
          const persona = asignacion.usuario.persona
          const nombreCompleto = `${persona.nombres}  ${persona.primerApellido}  ${persona.segundoApellido}`

          rows.push(createData(asignacion.usuario.id, nombreCompleto))
        })
      })
  } else if (usuarios) {
    rows.pop()
    usuarios.forEach((usuario) => {
      rows.push(createData(usuario.id, usuario.nombres))
    })
  }

  const handleClick = (event: React.MouseEvent<unknown>, name: number) => {
    const selectedIndex = selected.indexOf(name)
    let newSelected: number[] = []

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, name)
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1))
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1))
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      )
    }
    setSelected(newSelected)
  }
  return (
    <>
      <Grid style={{ padding: '30px' }}>
        <TableContainer>
          <Table
            sx={{ minWidth: '100%', padding: '30px' }}
            aria-label="simple table"
          >
            <TableHead>
              <TableRow>
                <TableCell>Nombre</TableCell>
                <TableCell>Asignar</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map((a) => (
                <TableRow
                  key={a.name}
                  sx={{ '&:last-child td, &:last-child th': { border: 0 } }}
                >
                  <TableCell component="th" scope="row">
                    {a.name}
                  </TableCell>
                  <Checkbox
                    checked={!selected.includes(parseInt(a.id)) ? true : false}
                    onClick={(event) => handleClick(event, parseInt(a.id))}
                  ></Checkbox>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Grid>

      <Grid
        style={{
          margin: '10px',
          display: 'flex',
          flexDirection: 'row',
          justifyContent: 'right',
        }}
      >
        <Button
          sx={{ margin: '5px' }}
          variant={'outlined'}
          onClick={accionCancelar}
        >
          Cancelar
        </Button>
        <Button
          sx={{ margin: '5px' }}
          variant={'contained'}
          onClick={() => accionGuardar(selected)}
        >
          Guardar
        </Button>
      </Grid>
    </>
  )
}
