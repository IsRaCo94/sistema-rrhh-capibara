import { Button, DialogContent, Grid, Typography } from '@mui/material'
import { DatoLaboralType } from '../../../types/ficha-personal/fichaPersonalType'
import { LibreriaFechas } from '../../../../../../common/lib/libreria-fechas'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import {
  Constantes,
  TipoPersonal,
  TiposMovimientosCONSULTOR,
  TiposMovimientosITEM,
} from '@/config'
import { ReactNode, useEffect, useState } from 'react'
import { ColumnaType } from '@/common/types'
import { CustomDataTable } from '@/common/components/ui'
import PdfPreview from '@/common/components/ui/preview/PdfPreview'
import { imprimir } from '@/common/utils/imprimir'
import { DocumentoType } from '@/modules/admin/permisos/types/permisosCRUDTypes'
import { ArchivoType } from '@/common/components/ui/form'
import { useSession } from '@/common/hooks'
interface verDatosLaboralesType {
  datoLaboral?: DatoLaboralType
  titulo?: string
  accionCancelar: () => void
}
export const VerDatosLaborales = ({
  datoLaboral,
  accionCancelar,
}: verDatosLaboralesType) => {
  const columnas: Array<ColumnaType> = [
    { campo: 'tipo funcionario', nombre: 'Tipo funcionario' },
    { campo: 'cargo', nombre: 'Cargo' },
    { campo: 'unidad_organizacional', nombre: 'Unidad organizacional' },
    { campo: 'nro_documento_contrato', nombre: 'Nro. de documento / Contrato' },
    { campo: 'nro_item', nombre: 'Nro. de ítem' },
    { campo: 'nro_programa', nombre: 'Nro. de programa' },
    { campo: 'fecha_inicio', nombre: 'Fecha inicio' },
    { campo: 'fecha_fin', nombre: 'Fecha fin' },
    { campo: 'tipo_movimiento', nombre: 'Tipo movimiento' },
  ]

  const contenidoTabla: Array<Array<ReactNode>> = [
    [
      <Typography key="tipoFuncionario" variant={'subtitle2'}>
        {`${datoLaboral?.tipoFuncionario}`}
      </Typography>,
      <Typography key="cargo" variant={'subtitle2'}>
        {datoLaboral?.cargo ? datoLaboral.cargo : '-'}
      </Typography>,
      <Typography key="unidadOrganizacional" variant={'subtitle2'}>
        {datoLaboral?.unidadOrganizacional}
      </Typography>,
      <Typography key="nroDocumento" variant={'subtitle2'}>
        {datoLaboral?.nroDocumento ? datoLaboral.nroDocumento : '-'}
      </Typography>,
      <Typography key="nroItem" variant={'subtitle2'}>
        {datoLaboral?.nroItem ? datoLaboral.nroItem : '-'}
      </Typography>,
      <Typography key="nroPrograma" variant={'subtitle2'}>
        {datoLaboral?.nroPrograma ?? '-'}
      </Typography>,
      <Typography key="fechaIngreso" variant={'subtitle2'}>
        {datoLaboral!.fechaIngreso
          ? LibreriaFechas.formatearDDMMYYYY(datoLaboral!.fechaIngreso)
          : '-'}
      </Typography>,
      <Typography key="fechaDesvinculacion" variant={'subtitle2'}>
        {datoLaboral!.fechaDesvinculacion
          ? LibreriaFechas.formatearDDMMYYYY(datoLaboral!.fechaDesvinculacion)
          : '-'}
      </Typography>,
      <Typography key="tipoMovimiento" variant={'subtitle2'}>
        {datoLaboral!.tipoFuncionario === TipoPersonal.ITEM
          ? TiposMovimientosITEM[
              datoLaboral!.tipoMovimiento as keyof typeof TiposMovimientosITEM
            ]
          : TiposMovimientosCONSULTOR[
              datoLaboral!
                .tipoMovimiento as keyof typeof TiposMovimientosCONSULTOR
            ]}
      </Typography>,
    ],
  ]

  const { sesionPeticion } = useSession()
  const [pdf, setPdf] = useState<ArchivoType | null | undefined>(null)
  useState<boolean>(false)

  const obtenerDocumentoPorNombre = async (documento: DocumentoType) => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/documentos/${documento.nombre}`,
        responseType: 'blob',
      })
      const adjunto = new File([respuesta], documento.nombrePublico, {
        type: 'application/pdf',
      })
      if (adjunto) {
        const newFile: ArchivoType = {
          nombre: adjunto.name,
          espacio: adjunto.size,
          tipo: adjunto.type,
          imgUrlLocal: URL.createObjectURL(adjunto),
        }
        return newFile
      }
      return null
    } catch (error) {
      imprimir(`Error al detalles del permiso`, error)
    }
  }

  const verPdfFunction = async (documento: DocumentoType) => {
    if (documento) {
      const file = await obtenerDocumentoPorNombre(documento)
      if (file) {
        setPdf(file)
      }
    }
  }
  useEffect(() => {
    if (datoLaboral?.documentos && datoLaboral.documentos.length > 0) {
      verPdfFunction(datoLaboral.documentos[0])
    }
  }, [])

  return (
    <>
      <DialogContent>
        <Grid item container direction="row" rowSpacing={1}>
          <Grid item xs={12}>
            <CustomDataTable
              columnas={columnas}
              contenidoTabla={contenidoTabla}
            />
          </Grid>
          {pdf ? (
            <Grid item xs={12}>
              <PdfPreview archivo={pdf} />
            </Grid>
          ) : (
            <Typography variant="subtitle2">
              No se encontró el documento adjunto.
            </Typography>
          )}
        </Grid>
      </DialogContent>
      <CustomDialogActions>
        <Button variant="text" sx={{ boxShadow: 2 }} onClick={accionCancelar}>
          Cerrar
        </Button>
      </CustomDialogActions>
    </>
  )
}
