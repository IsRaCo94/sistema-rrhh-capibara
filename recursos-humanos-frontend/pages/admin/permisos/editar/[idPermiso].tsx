import { LayoutUser } from '@/common/components/layouts'
import { FullScreenLoading } from '@/common/components/ui/FullScreenLoading'
import { useAlerts, useSession } from '@/common/hooks'
import { delay, InterpreteMensajes } from '@/common/utils'
import { imprimir } from '@/common/utils/imprimir'
import { Constantes, TipoAccionSolicitudSalida } from '@/config'
import { Horarios } from '@/modules/admin/asignacion-horarios/types/designacionHorariosCRUDTypes'
import {
  FlujoAprobacionType,
  PermisoCRUDType,
} from '@/modules/admin/permisos/types/permisosCRUDTypes'
import {
  FeriadosType,
  TipoPermisoCRUDType,
} from '@/modules/admin/permisos/types/tipoPermisoCRUDType'
import VistaCrearSolicitudSalida from '@/modules/admin/permisos/ui/crear-solicitud-salida/VistaCrearSolicitudSalida'
import { NextPage } from 'next'
import { useRouter } from 'next/router'
import { useEffect, useState } from 'react'

const EditarPermisoUsuario: NextPage = () => {
  const [loading, setLoading] = useState<boolean>(true)
  const [permiso, setPermiso] = useState<PermisoCRUDType>()
  const [flujoAprobacion, setFlujoAprobacion] = useState<FlujoAprobacionType>()
  const [mensajeFlujo, setMensajeFlujo] = useState<string>('')
  const [tipoPermisos, setTipoPermisos] = useState<Array<TipoPermisoCRUDType>>(
    []
  )
  const [horarioUsuario, setHorarioUsuario] = useState<Horarios>()
  const [feriados, setFeriados] = useState<Array<FeriadosType>>([])

  const { sesionPeticion } = useSession()
  const { Alerta } = useAlerts()
  const router = useRouter()
  const { idPermiso } = router.query

  const obtenerPermiso = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/${idPermiso}`,
      })
      setPermiso(respuesta.datos)
    } catch (error) {
      Alerta({ mensaje: InterpreteMensajes(error), variant: 'error' })
      router.push('/admin/permisos')
    }
  }

  const obtenerFlujoAprobacion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/usuarios/listar-para-permisos`,
      })
      setFlujoAprobacion(respuesta.datos)
    } catch (error) {
      imprimir(`Error al obtener usuarios`, error)
      Alerta({ mensaje: `${InterpreteMensajes(error)}`, variant: 'error' })
      setMensajeFlujo(`${InterpreteMensajes(error)}`)
    }
  }

  const obtenerTipoPermisoPeticion = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/permisos/tipos-de-permisos/solicitud`,
      })
      setTipoPermisos(respuesta.datos.filas)
    } catch (e) {
      imprimir(`Error al obtener tipos de permisos`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
      throw e
    }
  }

  const obtenerHorarioPorUsuario = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/horarios/usuario/detalle`,
      })
      setHorarioUsuario(respuesta.datos)
    } catch (e) {
      imprimir(`Error al obtener horario por usuario`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  const obtenerFeriados = async () => {
    try {
      const respuesta = await sesionPeticion({
        url: `${Constantes.baseUrl}/feriados/departamento`,
      })
      setFeriados(respuesta.datos?.filas ?? [])
    } catch (e) {
      imprimir(`Error al obtener los feriados`, e)
      Alerta({ mensaje: `${InterpreteMensajes(e)}`, variant: 'error' })
    }
  }

  useEffect(() => {
    async function cargarDatos() {
      setLoading(true)
      await obtenerPermiso()
      await obtenerFlujoAprobacion()
      await obtenerTipoPermisoPeticion()
      await obtenerHorarioPorUsuario()
      await obtenerFeriados()
      await delay(500)
    }
    if (idPermiso) {
      cargarDatos().finally(() => setLoading(false))
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idPermiso])

  return (
    <LayoutUser title="Editar Solicitud de Salida">
      {loading ? (
        <FullScreenLoading />
      ) : (
        <VistaCrearSolicitudSalida
          titulo="Editar Solicitud de Salida"
          flujoAprobacion={flujoAprobacion}
          mensajeFlujo={mensajeFlujo}
          tipoPermisos={tipoPermisos}
          horarioUsuario={horarioUsuario}
          feriados={feriados}
          esModificacion={
            permiso?.tipoAccion === TipoAccionSolicitudSalida.MODIFICACION
          }
          permiso={permiso}
        />
      )}
    </LayoutUser>
  )
}
export default EditarPermisoUsuario
