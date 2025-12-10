'use client'
import { LayoutUser } from '@/common/components/layouts'
import { FullScreenLoading } from '@/common/components/ui/FullScreenLoading'
import { useAlerts, useSession } from '@/common/hooks'
import { delay, InterpreteMensajes, siteName } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes } from '@/config'
import { CrearHorariosCRUDType } from '@/modules/admin/horario/types/CrearEditarHorarioType'
import VistaCrearHorario from '@/modules/admin/horario/ui/VistaCrearHorario'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import React, { useEffect, useState } from 'react'

const CrearNuevoHorario: NextPage = () => {
  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const router = useRouter()
  const { id: idHorario } = router.query
  const [loading, setLoading] = useState<boolean>(true)
  const [horarioEdicion, setHorarioEdicion] = useState<
    CrearHorariosCRUDType | undefined
  >()
  const obtenerHorarioPorId = async (idHorario: string) => {
    try {
      setLoading(true)
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/obtener-horario/${idHorario}`,
      })
      setHorarioEdicion(respuesta?.datos)
    } catch (e) {
      imprimir('Error al obtener el horario', e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    } finally {
      delay(2000)
      setLoading(false)
    }
  }

  useEffect(() => {
    if (idHorario) {
      obtenerHorarioPorId(idHorario as string)
    } else {
      setLoading(false)
    }
  }, [idHorario])

  return (
    <LayoutUser title={`Horarios - ${siteName()}`}>
      {loading ? (
        <FullScreenLoading />
      ) : (
        <VistaCrearHorario
          horario={horarioEdicion}
          accion={horarioEdicion ? 'Editar' : 'Crear'}
        />
      )}
    </LayoutUser>
  )
}

export default CrearNuevoHorario
