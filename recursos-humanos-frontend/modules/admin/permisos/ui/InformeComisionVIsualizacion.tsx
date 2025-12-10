import { Grid, Typography, useTheme } from '@mui/material'
import { LibreriaFechas } from '../../../../common/lib/libreria-fechas'
import { InformeComisionCRUDType } from '../types/comisionCRUDType'
import { useEffect } from 'react'
import FormInputFile from '../../../../common/components/ui/form/FormInputFile'
import { useForm } from 'react-hook-form'
import { imprimir } from '../../../../common/utils/imprimir'
import { Constantes } from '../../../../config'
import { useSession } from '../../../../common/hooks'
import { DocumentoType } from '../types/permisosCRUDTypes'
import { nombreCompleto } from '../../../../common/utils'
import { LibreriaCadena } from '../../../../common/lib/libreria-cadena'

export const ComisionPrevisualizacion = ({
  informe,
  adjuntos,
}: {
  informe: InformeComisionCRUDType
  adjuntos?: Array<any>
}) => {
  const theme = useTheme()
  const { sesionPeticion } = useSession()

  const { control, setValue } = useForm({
    defaultValues: {
      adjuntos: adjuntos,
    },
  })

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
    if (informe.documentos) {
      for await (const documento of informe.documentos) {
        const adjunto = await obtenerDocumentoPorNombre(documento)
        adjuntosInformeViaje.push(adjunto)
      }
    }
    setValue('adjuntos', adjuntosInformeViaje)
  }

  useEffect(() => {
    obtenerDocumentosPermisos()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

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
          De
        </Typography>
        <Typography sx={{ ml: 1.5, mt: 1.5 }}>
          {LibreriaCadena.capitalizarTexto(
            nombreCompleto(informe.comisionOficial.usuario.persona)
          )}
        </Typography>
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
          Para
        </Typography>
        {/* TODO: Recuperar el nombre del 'para' (uno mismo) pero recuperandolo desde el back mediante el 'flujo' */}
        <Typography sx={{ ml: 1.5, mt: 1.5 }}> - </Typography>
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
          Cite
        </Typography>
        <Typography sx={{ ml: 1.5, mt: 1.5 }}>
          {informe.comisionOficial.cite}
        </Typography>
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
          informe.comisionOficial.fechaInicio
        )} - ${LibreriaFechas.formatearDDMMYYYY(
          informe.comisionOficial.fechaFin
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
        <Typography sx={{ ml: 1.5, mt: 1.5 }}>
          {informe.comisionOficial.objetivo}
        </Typography>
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
        <Typography sx={{ ml: 1.5, mt: 1.5 }}>
          {informe.comisionOficial.lugar}
        </Typography>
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
          Actividades
        </Typography>
        <style jsx global>
          {`
            .actividades * {
              font-family: ${theme.typography.fontFamily};
            }
            .actividades a {
              color: ${theme.palette.primary.main};
            }
          `}
        </style>
        <div
          className="actividades"
          style={{ marginLeft: '.8rem' }}
          dangerouslySetInnerHTML={{
            __html: informe.actividades ?? '',
          }}
        />
      </Grid>

      <Grid item xs={12}>
        <Grid item xs={12}>
          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 'fontWeightMedium',
              color: 'text.primary',
              display: 'flex',
              direction: 'row',
              mb: 1,
            }}
          >
            Adjuntos
          </Typography>
          <FormInputFile
            id="adjuntos"
            control={control}
            name="adjuntos"
            label=""
            multiple
            readonly={true}
            tiposPermitidos={['pdf']}
            // TODO: Hacer que sea requerido
          />
        </Grid>
      </Grid>
    </Grid>
  )
}
