import React, { useEffect, useState } from 'react'
import { RespaldosAsistenciaReadType } from '../types/respaldosAsistenciaCRUDTypes'
import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'
import { LibreriaFechas } from '@/common/lib/libreria-fechas'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import PdfPreview from '@/common/components/ui/preview/PdfPreview'
import { ArchivoType } from '@/common/components/ui/form'
import { Constantes } from '@/config'
import { useSession } from '@/common/hooks'
import { imprimir } from '@/common/utils/imprimir'
import { LibreriaCadena } from '@/common/lib/libreria-cadena'

export interface ModalRespaldosAsistenciaType {
  respaldosAsistencia?: RespaldosAsistenciaReadType
  accionCancelar: () => void
}

export const ModalDetalleRespaldoAsistencia = ({
  respaldosAsistencia,
  accionCancelar,
}: ModalRespaldosAsistenciaType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [archivoRecuperado, setArchivoRecuperado] = useState<ArchivoType>()
  const { sesionPeticion } = useSession()

  const [mostrarTodos, setMostrarTodos] = useState(false)

  const toggleMostrarTodos = () => {
    setMostrarTodos(!mostrarTodos)
  }

  const funcionariosAMostrar = mostrarTodos
    ? respaldosAsistencia!.nombresFuncionarios
    : respaldosAsistencia!.nombresFuncionarios.slice(0, 1)

  const obtenerDocumentoPorNombre = async (nombreArchivo: string) => {
    try {
      setLoadingModal(false)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${nombreArchivo}`,
        responseType: 'blob',
      })
      const url = URL.createObjectURL(
        new Blob([respuesta], { type: 'application/pdf' })
      )
      setArchivoRecuperado({
        nombre: 'reporte-recuperado',
        tipo: 'BASE64',
        espacio: 10,
        imgUrlLocal: url,
      })
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  useEffect(() => {
    obtenerDocumentoPorNombre(respaldosAsistencia!.documento.nombre)
  }, [])

  return (
    <>
      <DialogContent>
        <Grid container direction={'column'} justifyContent="space-evenly">
          <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Justificacón
              </Typography>
              <Typography variant={'subtitle2'}>
                {respaldosAsistencia!.justificacion.nombre}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={5}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Cite
              </Typography>
              <Typography variant={'subtitle2'}>
                {respaldosAsistencia!.cite}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={4}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Fecha Documento
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaFechas.formatearDDMMYYYY(
                  respaldosAsistencia!.fechaDocumento
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={12}>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { sm: 'row' },
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                <Typography variant={'subtitle2'} color={'GrayText'}>
                  Funcionario(s)
                </Typography>
                {respaldosAsistencia!.nombresFuncionarios.length > 1 ? (
                  <Typography
                    onClick={toggleMostrarTodos}
                    variant="caption"
                    sx={{
                      fontWeight: '600',
                      color: 'primary.main',
                      cursor: 'pointer',
                      '&:hover': {
                        color: 'primary.dark',
                        textDecoration: 'underline',
                      },
                    }}
                  >
                    {mostrarTodos
                      ? 'Ver menos'
                      : `Ver ${
                          respaldosAsistencia!.nombresFuncionarios.length - 1
                        } más`}
                  </Typography>
                ) : (
                  ''
                )}
              </Box>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: { xs: 'column', sm: 'row' },
                  flexWrap: 'wrap',
                  gap: 1,
                }}
              >
                {funcionariosAMostrar.map((nombre, index) => (
                  <Typography key={nombre} variant={'subtitle2'}>
                    {LibreriaCadena.capitalizarTexto(nombre)}
                    {index < funcionariosAMostrar.length - 1 ? ', ' : ''}
                  </Typography>
                ))}
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Fecha Inicio Salida
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaFechas.formatearDDMMYYYY(
                  respaldosAsistencia!.fechaInicio
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Hora Inicio
              </Typography>
              <Typography variant={'subtitle2'}>
                {respaldosAsistencia!.horaInicio}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Fecha Fin Salida
              </Typography>
              <Typography variant={'subtitle2'}>
                {LibreriaFechas.formatearDDMMYYYY(
                  respaldosAsistencia!.fechaFin
                )}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Hora Fin
              </Typography>
              <Typography variant={'subtitle2'}>
                {respaldosAsistencia!.horaFin}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Observación
              </Typography>
              <Typography variant={'subtitle2'}>
                {respaldosAsistencia!.observacion
                  ? respaldosAsistencia!.observacion
                  : 'Sin observaciones'}
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              <Typography variant={'subtitle2'} color={'GrayText'}>
                Documento Adjunto
              </Typography>
            </Grid>
            <Grid item xs={12} sm={12} md={12}>
              {archivoRecuperado ? (
                <PdfPreview archivo={archivoRecuperado} />
              ) : (
                <Typography variant={'subtitle2'}>
                  No se encontró el documento adjunto.
                </Typography>
              )}
            </Grid>
          </Grid>
          <ProgresoLineal mostrar={loadingModal} />
          <Box height={'5px'} />
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button
          variant={'outlined'}
          disabled={loadingModal}
          onClick={accionCancelar}
        >
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
