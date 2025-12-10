import { useEffect, useState } from 'react'
import { useForm } from 'react-hook-form'

import { Box, Button, DialogContent, Grid } from '@mui/material'
import { useAlerts, useSession } from '@/common/hooks'
import { CrearPuestoEventualCRUDType } from '../types'
import { InterpreteMensajes, delay } from '@/common/utils'
import {
  FormInputDropdown,
  FormInputText,
  optionType,
} from '@/common/components/ui/form'
import ProgresoLineal from '@/common/components/ui/ProgresoLineal'
import CustomDialogActions from '@/common/components/ui/CustomDialogActions'
import { FormInputAutocomplete } from '@/common/components/ui/form/FormInputAutocomplete'
import { useEscalasSalariales } from '@/modules/admin/escalas-salariales/hooks'
import { useDebouncedCallback } from 'use-debounce'
import { useRouter } from 'next/router'
import { useObtenerUnidadesSinPadre } from '@/modules/admin/unidades/hooks'
import { Constantes, GruposParametricas, TODOS } from '@/config'
import { imprimir } from '@/common/utils/imprimir'
import { ParametroCRUDType } from '@/modules/admin/parametros/types/parametrosCRUDTypes'

export interface ModalPuestoType {
  accionCorrecta: () => void
  accionCancelar: () => void
}

export const ModalPuestoEventual = ({
  accionCorrecta,
  accionCancelar,
}: ModalPuestoType) => {
  const router = useRouter()
  const { id } = router.query
  const [loadingModal, setLoadingModal] = useState<boolean>(false)
  const { Alerta } = useAlerts()
  const { sesionPeticion } = useSession()
  const [parametrosData, setParametrosData] = useState<ParametroCRUDType[]>([])

  const { handleSubmit, control } = useForm<CrearPuestoEventualCRUDType>({
    defaultValues: {
      idUnidadOrganizacional: { key: '', value: '', label: '' },
      tipoPuesto: { key: '', value: '', label: '' },
      nombre: '',
      idEscalaSalarial: { key: '', value: '', label: '' },
      cantidad: 1,
    },
  })
  const guardarPuestoEventual = async (datos: CrearPuestoEventualCRUDType) => {
    try {
      setLoadingModal(true)
      await delay(1000)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/gestiones/${id}/personal-eventual`,
        tipo: 'post',
        body: {
          ...datos,
          tipoFuncinario: datos.tipoPuesto?.label,
          idUnidadOrganizacional: datos.idUnidadOrganizacional?.key,
          idEscalaSalarial: datos.idEscalaSalarial?.key,
          cantidad: Number(datos.cantidad),
        },
      })
      Alerta({
        mensaje: InterpreteMensajes(respuesta),
        variant: 'success',
      })
      accionCorrecta()
    } catch (e) {
      imprimir(`Error al crear o actualizar asignacion de puesto`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      setLoadingModal(false)
    }
  }

  const [filtroCargo, setFiltroCargo] = useState<string>('')
  const { escalasSalarialesData } = useEscalasSalariales(
    id as string,
    1,
    30,
    filtroCargo
  )

  const debouncedEscalasSalariales = useDebouncedCallback(
    (filtroCargo: string) => {
      setFiltroCargo(filtroCargo)
    },
    1000
  )
  const { unidadesSinPadreData } = useObtenerUnidadesSinPadre(id)

  const obtenerParametrosPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/parametros/${GruposParametricas.TIPO_EMPLEADO}/ACTIVO/listado`,
      })
      setParametrosData(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener parametros`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const tipoFuncinario = (data: ParametroCRUDType[]) => {
    const arr: optionType[] = []
    for (const tipo of data) {
      if (tipo.nombre != TODOS) {
        arr.push({ key: tipo.nombre, value: tipo.nombre, label: tipo.nombre })
      }
    }
    return arr
  }

  useEffect(() => {
    obtenerParametrosPeticion().finally()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <form onSubmit={handleSubmit(guardarPuestoEventual)}>
      <DialogContent>
        <Grid container justifyContent="space-evenly" spacing={2}>
          <Grid item xs={12} sm={12} md={12}>
            <FormInputText
              id={'nombre'}
              control={control}
              name="nombre"
              label="Puesto"
              disabled={loadingModal}
              onChange={({ target }) => {
                target.value = target.value.toUpperCase()
              }}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
          <Grid item xs={8} sm={9} md={9}>
            <FormInputDropdown
              id={'tipo-puesto'}
              name="tipoPuesto"
              control={control}
              label="Tipo Puesto"
              disabled={loadingModal}
              options={tipoFuncinario(parametrosData)}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
          <Grid item xs={4} sm={6} md={3}>
            <FormInputText
              id={'cantidad'}
              control={control}
              name="cantidad"
              label="Cantidad"
              disabled={loadingModal}
              type="number"
              rules={{
                required: 'El campo es requerido',
                valueAsNumber: true,
                min: { value: 1, message: 'La cantidad mínima es 1' },
                max: { value: 30, message: 'La cantidad máxima es 30' },
              }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            <FormInputAutocomplete
              id={'idUnidadOrganizacionañ'}
              control={control}
              name={'idUnidadOrganizacional'}
              label={'Unidad Organizacional'}
              options={unidadesSinPadreData.map((unidadOrganizacional) => ({
                key: `${unidadOrganizacional.id}`,
                value: `${unidadOrganizacional.id}`,
                label: `${unidadOrganizacional.nombre}`,
              }))}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
          <Grid item xs={12} sm={12} md={12}>
            <FormInputAutocomplete
              id={'idEscalaSalarial'}
              control={control}
              name="idEscalaSalarial"
              label={'Escala Salarial'}
              freeSolo
              newValues
              forcePopupIcon
              options={
                escalasSalarialesData
                  ? escalasSalarialesData.filas.map((escala) => ({
                      key: escala.id,
                      value: escala.id,
                      label: escala.cargo,
                    }))
                  : []
              }
              onInputChange={(event, value) => {
                debouncedEscalasSalariales(value)
              }}
              getOptionLabel={(option) => option.label}
              renderOption={(option) => <>{option.label}</>}
              rules={{
                required: 'Este campo es requerido',
              }}
            />
          </Grid>
        </Grid>
        <Box height={'10px'} />
        <ProgresoLineal mostrar={loadingModal} />
        <Box height={'5px'} />
      </DialogContent>
      <CustomDialogActions>
        <Button
          variant={'outlined'}
          disabled={loadingModal}
          onClick={accionCancelar}
        >
          Cancelar
        </Button>
        <Button variant={'contained'} disabled={loadingModal} type={'submit'}>
          Guardar
        </Button>
      </CustomDialogActions>
    </form>
  )
}
