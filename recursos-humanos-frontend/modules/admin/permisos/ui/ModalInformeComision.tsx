import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'
import { delay, InterpreteMensajes } from '../../../../common/utils'
import { Constantes } from '../../../../config'
import { Box, Button, DialogContent, Grid, Typography } from '@mui/material'
import { optionType } from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import { useAlerts, useSession } from '../../../../common/hooks'
import { imprimir } from '../../../../common/utils/imprimir'
import { UsuarioCRUDType } from '../../usuarios/types/usuariosCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'
import { FormInputAutocomplete } from '../../../../common/components/ui/form/FormInputAutocomplete'
import {
  CrearEditarInformeComisionCRUDType,
  MiComisionCRUDType,
} from '../../permisos/types/comisionCRUDType'
import FormInputFile from '../../../../common/components/ui/form/FormInputFile'
import { FormInputWysiwyg } from '../../../../common/components/ui/form/ForFormInputWysiwyg'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { DocumentoType } from '../../permisos/types/permisosCRUDTypes'

export interface ModalComisionType {
  comision: MiComisionCRUDType
  modoLectura?: boolean
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const VistaModalInformeComision = ({
  comision,
  modoLectura,
  accionCorrecta,
  accionCancelar,
}: ModalComisionType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const [funcionarios, setFuncionarios] = useState<UsuarioCRUDType[]>([])
  const [errorDataUsuarios, setErrorDataUsuarios] = useState<any>()

  const { Alerta } = useAlerts()

  const { sesionPeticion } = useSession()

  const { handleSubmit, control, setValue } =
    useForm<CrearEditarInformeComisionCRUDType>({
      defaultValues: {
        id: comision.informeViaje?.id,
        actividades: comision.informeViaje?.actividades,
        adjuntos: comision.informeViaje?.adjuntos,
        idComisionOficial: comision.id,
      },
    })

  const obtenerUsuariosPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar-nombres`,
      })
      setFuncionarios(respuesta.datos?.filas)
      setErrorDataUsuarios(null)
    } catch (e) {
      imprimir(`Error al obtener usuarios`, errorDataUsuarios, e)
      setErrorDataUsuarios(e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const enviarInformeComisionOficial = async (
    data: CrearEditarInformeComisionCRUDType
  ) => {
    const formData = new FormData()
    if (data.id) {
      formData.append('id', String(data.id))
    }

    formData.append('idComisionOficial', data.idComisionOficial)

    if (data?.adjuntos) {
      for (let i = 0; i < data.adjuntos.length; i++) {
        formData.append('adjuntos', data.adjuntos[i])
      }
    }

    formData.append('actividades', data?.actividades)

    await guardarActualizarRespaldosAsistenciasPeticion(formData)
  }

  const guardarActualizarRespaldosAsistenciasPeticion = async (
    informeViaje: FormData
  ) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const informeViajeId = informeViaje.get('id')
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/informes-viajes${
          informeViajeId ? `/${informeViajeId}` : ''
        }`,
        tipo: !!informeViajeId ? 'patch' : 'post',
        body: informeViaje,
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e: any) {
      const traducirMensajes = {
        'File too large': 'Archivo demasiado grande',
        'Too many files': 'Demasiados archivos',
      }
      e.mensaje =
        traducirMensajes[e.mensaje as keyof typeof traducirMensajes] ||
        e.mensaje
      imprimir(`Error al crear o actualizar usuario: `, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const ComisionPrevisualizacion = ({
    comision,
  }: {
    comision: MiComisionCRUDType
  }) => {
    return (
      <Grid container spacing={2} sx={{ mt: 0, mb: 2 }}>
        <Grid item xs={12} md={6}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
              display: 'flex',
              direction: 'row',
            }}
          >
            Cite
          </Typography>
          <Typography sx={{ ml: 1.5, mt: 1.5 }}>{comision.cite}</Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
              display: 'flex',
              direction: 'row',
            }}
          >
            Periodo
          </Typography>
          <Typography
            sx={{ ml: 1.5, mt: 1.5 }}
          >{`${LibreriaFechas.formatearDDMMYYYY(
            comision.fechaInicio
          )} - ${LibreriaFechas.formatearDDMMYYYY(
            comision.fechaFin
          )}`}</Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
              display: 'flex',
              direction: 'row',
            }}
          >
            Objetivo o Justificación
          </Typography>
          <Typography sx={{ ml: 1.5, mt: 1.5 }}>{comision.objetivo}</Typography>
        </Grid>

        <Grid item xs={12} md={6}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
              display: 'flex',
              direction: 'row',
            }}
          >
            Lugar
          </Typography>
          <Typography sx={{ ml: 1.5, mt: 1.5 }}>{comision.lugar}</Typography>
        </Grid>
      </Grid>
    )
  }

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      return adjunto
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const obtenerDocumentosPermisos = async () => {
    const adjuntosInformeViaje: Array<any> = []
    if (comision.informeViaje?.documentos) {
      for await (const documento of comision.informeViaje?.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        adjuntosInformeViaje.push(adjunto)
      }
    }
    setValue('adjuntos', adjuntosInformeViaje)
  }

  useEffect(() => {
    obtenerUsuariosPeticion()
    obtenerDocumentosPermisos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(enviarInformeComisionOficial)}>
      <DialogContent>
        <Grid container spacing={1}>
          <Grid item container spacing={1}>
            <Grid item xs={12}>
              <FormInputAutocomplete
                label="Para"
                name="idFuncionarioPara"
                id="idFuncionarioPara"
                control={control}
                loading={loadingModal}
                options={funcionarios.map((usuario: UsuarioCRUDType) => ({
                  label: `${usuario.persona.nombres} ${usuario.persona.primerApellido} ${usuario.persona.segundoApellido}`,
                  key: usuario.id,
                  value: usuario.id,
                }))}
                getOptionLabel={(option: optionType) => option.label}
                renderOption={(option: optionType) => <>{option.label}</>}
                disabled={loadingModal || modoLectura}
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
            <Grid item xs={12}>
              <ComisionPrevisualizacion comision={comision} />
            </Grid>
            <Grid item xs={12}>
              <FormInputWysiwyg
                id={'actividades'}
                control={control}
                name="actividades"
                label="Actividades Realizadas"
                rules={{ required: 'Este campo es requerido' }}
              />
            </Grid>
          </Grid>
          <Box height={'15px'} />
          <Grid item container spacing={2}>
            <Grid item xs={12}>
              <FormInputFile
                id="adjuntos"
                control={control}
                name="adjuntos"
                label="Adjunto"
                multiple
                disabled={loadingModal}
                tiposPermitidos={['pdf']}
              />
            </Grid>
          </Grid>
          <Box height={'10px'} />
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
          Cancelar
        </Button>
        {!modoLectura && (
          <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
            Enviar
          </Button>
        )}
      </CustomDialogActions>
    </form>
  )
}
