import { useEffect, useState } from 'react'
import {
  usuariosFaltantes,
  usuariosNoAsignados,
} from '../types/designacionHorariosCRUDTypes'
import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'
import { CustomDataTable, IconoTooltip } from '@/common/components/ui'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { ColumnaType } from '@/common/types'
import { useAuth } from '@/context/auth'

interface NoAsignadotypeData {
  usuarios: usuariosNoAsignados | undefined
  accionCancelar: () => void
}

export const VistaModalUsuarioSinAsignacion = ({
  usuarios,
  accionCancelar,
}: NoAsignadotypeData) => {
  const [limite, setLimite] = useState<number>(10)
  const [pagina, setPagina] = useState<number>(1)
  const [total, setTotal] = useState<number>(0)

  const columnas: Array<ColumnaType> = [
    { campo: 'nro', nombre: 'Nro' },
    { campo: 'funcionario', nombre: 'Funcionario' },
  ]

  const { estaAutenticado } = useAuth()
  const [usuariosFaltantes, setUsuariosFaltantes] = useState<
    usuariosFaltantes[]
  >([])
  const limitarDatosPaginacion = () => {
    if (usuarios) {
      const paginacion = pagina === 1 ? pagina - 1 : (pagina - 1) * 10
      const dataUsuariosFaltantes = []
      for (let index = paginacion; index < pagina * limite; index++) {
        if (usuarios?.usuariosFaltantes[index]) {
          const data = usuarios?.usuariosFaltantes[index]
          dataUsuariosFaltantes.push(data)
        } else {
          break
        }
      }
      setUsuariosFaltantes(dataUsuariosFaltantes)
    }
  }

  useEffect(() => {
    if (usuarios) {
      setTotal(usuarios.cantidadUsuariosFaltantes)
      setLimite(10)
      limitarDatosPaginacion()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [estaAutenticado, limite, pagina])

  const contenidoTabla: Array<Array<React.ReactNode>> = usuariosFaltantes.map(
    (usuario, index) => [
      <Typography key={`${index + 1}-${index}-nro`} variant={'subtitle2'}>{`${
        index + 1
      }`}</Typography>,
      <Typography key={`${index}-nombre`} variant={'subtitle2'}>
        {usuario.nombreUsuario}
      </Typography>,
    ]
  )

  const Paginacion = () => {
    return (
      <Grid
        container
        direction="row"
        justifyContent="end"
        alignItems="center"
        sx={{ pt: 1, pb: 0 }}
      >
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'row',
            m: 0,
            borderRadius: 1,
            alignItems: 'center',
          }}
        >
          <Typography color={'text.secondary'} variant={'subtitle2'}>
            {`${Math.max((pagina - 1) * limite, 1)}-${Math.min(
              pagina * limite,
              total
            )} de ${total}`}
          </Typography>
          <IconoTooltip
            id={'anteriorPagina'}
            name={'Anterior página'}
            desactivado={pagina == 1}
            titulo={'Anterior página'}
            accion={() => {
              setPagina(pagina - 1)
            }}
            icono={'chevron_left'}
          />
          <IconoTooltip
            id={'siguientePagina'}
            name={'Siguiente página'}
            desactivado={pagina * limite >= total}
            titulo={'Siguiente página'}
            accion={() => {
              setPagina(pagina + 1)
            }}
            icono={'chevron_right'}
          />
        </Box>
      </Grid>
    )
  }

  return (
    <>
      <DialogContent>
        <CustomDataTable
          columnas={columnas}
          seleccionable={false}
          contenidoTabla={contenidoTabla}
          paginacion={<Paginacion />}
        />
      </DialogContent>
      <CustomDialogActions>
        <Button variant={'outlined'} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
