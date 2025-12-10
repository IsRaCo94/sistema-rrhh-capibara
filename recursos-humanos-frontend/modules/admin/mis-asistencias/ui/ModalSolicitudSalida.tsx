import React, { useState } from 'react'
import { useForm } from 'react-hook-form'

import { Box, Button, DialogContent, Grid } from '@mui/material'
import { FormInputDropdownMultiple } from '../../../../common/components/ui/form'
import ProgresoLineal from '../../../../common/components/ui/ProgresoLineal'
import {
  MisAsistenciasCRUDType,
  SolicitudSalidaCRUD,
} from '../types/mis-asistenciasCRUDTypes'
import CustomDialogActions from '../../../../common/components/ui/CustomDialogActions'

export interface ModalRegistrosType {
  registro: MisAsistenciasCRUDType
  accionCorrecta: () => void
  accionCancelar: () => void
}
const roles = [
  { id: '1', nombre: 'Salud' },
  { id: '2', nombre: 'Problema Tecnico' },
  { id: '3', nombre: 'Trabajo' },
]
export const VistaModalSolicitudSalida = ({
  registro,
  accionCancelar,
}: ModalRegistrosType) => {
  const [loadingModal, setLoadingModal] = useState<boolean>(false)

  const { control } = useForm<SolicitudSalidaCRUD>({
    defaultValues: {
      id: registro?.id,
      tipo: [],
      justificacion: '',
      archivo: '',
      date_created: '',
    },
  })

  return (
    <>
      <form>
        <DialogContent>
          <Grid container direction={'column'} justifyContent="center">
            <Grid container direction="row" spacing={{ xs: 2, sm: 1, md: 2 }}>
              <Grid item xs={12} sm={12} md={12}>
                <FormInputDropdownMultiple
                  id={'tipo'}
                  name="tipo"
                  control={control}
                  label="Tipo"
                  disabled={loadingModal}
                  options={roles.map((role) => ({
                    key: role.id,
                    value: role.id,
                    label: role.nombre,
                  }))}
                  rules={{ required: 'Este campo es requerido' }}
                />
              </Grid>
              <Grid
                item
                xs={12}
                sm={12}
                md={12}
                justifyContent="center"
                direction={'column'}
              >
                <input
                  type="file"
                  id="avatar"
                  name="avatar"
                  accept="image/png, image/jpeg"
                  style={{ display: 'none' }}
                />
                <label
                  htmlFor="avatar"
                  style={{
                    backgroundColor: 'white',
                    border: '2px solid blue',
                    padding: '10px 20px',
                    borderRadius: '5px',
                    cursor: 'pointer',
                    color: 'black',
                  }}
                >
                  Select a file
                </label>
              </Grid>
              <ProgresoLineal mostrar={loadingModal} />
              <Box height={'5px'} />
            </Grid>
          </Grid>
        </DialogContent>

        <CustomDialogActions>
          <Button
            variant={'outlined'}
            disabled={loadingModal}
            onClick={() => {
              accionCancelar()
              setLoadingModal(true)
            }}
          >
            Cancelar
          </Button>
          <Button
            variant={'contained'}
            disabled={loadingModal}
            onClick={() => {
              accionCancelar()
              setLoadingModal(true)
            }}
          >
            Guardar
          </Button>
        </CustomDialogActions>
      </form>
    </>
  )
}
