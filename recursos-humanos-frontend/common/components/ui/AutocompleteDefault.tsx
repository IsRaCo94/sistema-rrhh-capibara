import {
  Autocomplete,
  Grid,
  MenuItem,
  TextField,
  Typography,
} from '@mui/material'
import PersonIcon from '@mui/icons-material/Person'
import GroupsIcon from '@mui/icons-material/Groups'
import CorporateFareIcon from '@mui/icons-material/CorporateFare'

export interface tipoListaAutocompletado {
  todos: any
  titulo: string
  placeHolder?: string
  incluirIcono?: boolean
  setValoresSeleccionados: (value: any[]) => void
  setValue: (destinatarios: string, value: any[]) => void
}
export const ListaAutocompletado = ({
  todos,
  incluirIcono = true,
  placeHolder = 'Asignar',
  titulo,
  setValoresSeleccionados,
  setValue,
}: tipoListaAutocompletado) => {
  const modificarValores = (value: any[]) => {
    setValoresSeleccionados(value)
    setValue(
      'destinatarios',
      value.map((a) => a.id)
    )
  }
  return (
    <Grid item xs={12} sm={12} md={12}>
      <Typography variant={'subtitle2'}>{titulo}</Typography>
      <Autocomplete
        multiple
        id="asignar"
        groupBy={(option) => option.unidad}
        size="medium"
        options={todos}
        onChange={(event, value) => {
          modificarValores(value)
        }}
        getOptionLabel={(option) => option.nombres}
        defaultValue={[todos[todos.length - 1]]}
        renderInput={(params) => (
          <>
            <TextField {...params} placeholder={placeHolder} />
          </>
        )}
        renderOption={(props, option) => (
          <MenuItem {...props}>
            <Typography variant={'subtitle2'}>
              {option.id.includes('-U') ? (
                <PersonIcon />
              ) : option.id.includes('-O') ? (
                <CorporateFareIcon />
              ) : option.id.includes('-T') ? (
                <GroupsIcon />
              ) : incluirIcono ? (
                <PersonIcon />
              ) : (
                ''
              )}{' '}
              {option.nombres}
            </Typography>
          </MenuItem>
        )}
      />
    </Grid>
  )
}
