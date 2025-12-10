import {
  Autocomplete,
  Box,
  Checkbox,
  Grid,
  TextField,
  Typography,
} from '@mui/material'
import { general } from '@/modules/admin/asignacion-horarios/types/designacionHorariosCRUDTypes'
import CheckBoxIcon from '@mui/icons-material/CheckBox'
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank'
export interface tipoListaAutocompletado {
  todos: general[]
  titulo: string
  loading: boolean
  valores: general[]
  placeHolder?: string
  incluirIcono?: boolean
  setValoresSeleccionados: (value: any[]) => void
  setValue: (destinatarios: string, value: any[]) => void
}
export const ListaAutocompletado = ({
  todos,
  loading,
  valores,
  placeHolder,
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

  const icon = <CheckBoxOutlineBlankIcon fontSize="small" />
  const checkedIcon = <CheckBoxIcon fontSize="small" />
  return (
    <Grid item xs={12} sm={12} md={12}>
      <Typography variant={'subtitle2'}>{titulo}</Typography>
      <Autocomplete
        multiple
        value={valores}
        id="asignar"
        size="medium"
        options={todos}
        onChange={(event, value) => {
          modificarValores(value)
        }}
        clearText="Limpiar"
        getOptionLabel={(option) => option.sigla || option.nombres}
        loading={loading}
        renderInput={(params) => (
          <TextField {...params} variant="outlined" placeholder={placeHolder} />
        )}
        filterOptions={(options, params) => {
          const filtered = options.filter((option) => {
            return (
              option.nombres
                .toLowerCase()
                .includes(params.inputValue.toLowerCase()) ||
              (option.nroDocumento &&
                option.nroDocumento
                  .toLowerCase()
                  .includes(params.inputValue.toLowerCase()))
            )
          })
          return filtered
        }}
        isOptionEqualToValue={(option, value) => {
          return option.id === value.id
        }}
        getOptionDisabled={(option) => {
          return valores.some((a) => a.id === '1-T' && option.id !== '1-T')
        }}
        renderOption={(props, option, { selected }) => (
          <li {...props}>
            <Checkbox
              icon={icon}
              checkedIcon={checkedIcon}
              style={{ marginRight: 8 }}
              checked={selected}
            />
            <Box>
              <Typography
                variant="subtitle2"
                fontWeight={selected ? 'fontWeightMedium' : 'fontWeightRegular'}
              >
                {option.nombres.toUpperCase()}
              </Typography>
              {option.nroDocumento ? (
                <Typography variant="subtitle2" color={'text.secondary'}>
                  {`C.I: ${option.nroDocumento}`}
                </Typography>
              ) : option.sigla ? (
                <Typography variant="subtitle2" color={'text.secondary'}>
                  {option.sigla}
                </Typography>
              ) : null}
            </Box>
          </li>
        )}
      />
    </Grid>
  )
}
