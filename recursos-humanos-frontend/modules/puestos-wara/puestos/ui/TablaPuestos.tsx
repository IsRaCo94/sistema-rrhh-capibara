// import { IconoTooltip } from '@/common/components/ui'
// import { BotonBuscar } from '@/common/components/ui/botones/BotonBuscar'
// import { CriterioOrdenType } from '@/common/types/ordenTypes'
// import { imprimir } from '@/common/utils/imprimir'
// import { Avatar, Box, Tooltip, Typography } from '@mui/material'
// import { ReactNode, useEffect, useState } from 'react'
// import { usePuestos } from '../hooks'
// import { FiltroPuestos } from './FiltroPuestos'
// import { Paginacion } from '@/common/components/ui/Paginacion'
// import { CasbinTypes } from '@/common/types'
// import { useAuth } from '@/context/auth'
// import { useRouter } from 'next/router'
// import { titleUperCase } from '@/common/utils'
// import { CustomDataTableResponsive } from '@/common/components/ui/CustomDataTableResponsive'
// import {
//   nodoType,
//   puestoType,
// } from '@/common/components/ui/baseTree/base-tree-types'
// import { convertBase64ToBlob } from '@/common/utils/images'
// import { UnidadOrganizacionalCRUDType } from '@/modules/admin/unidades/types/unidadOrganizacionalCRUDType'

// export interface TablaPuestosProps {
//   unidadesOrganizacionales: nodoType | null
//   idGestion: string
//   mostrarCardsEnTabla?: boolean
//   unidadOrganizacional?: UnidadOrganizacionalCRUDType | null
//   abrirRemoverAsignacion: (puesto: puestoType) => void
//   abrirDetalles: (puesto: puestoType) => void
//   abrirEdicion: (puesto: puestoType) => void
// }

// export const TablaPuestos = ({
//   unidadesOrganizacionales,
//   idGestion,
//   mostrarCardsEnTabla = false,
//   unidadOrganizacional,
//   abrirRemoverAsignacion,
//   abrirDetalles,
//   abrirEdicion,
// }: TablaPuestosProps) => {
//   const [filtroNombre, setFiltroNombre] = useState<string>('')
//   const [filtroEstado, setFiltroEstado] = useState<string>('')

//   const [mostrarFiltroPuestos, setMostrarFiltroPuestos] = useState(false)

//   // Variables de páginado
//   const [limite, setLimite] = useState<number>(10)
//   const [pagina, setPagina] = useState<number>(1)

//   // router para conocer la ruta actual
//   const { estaAutenticado, permisoUsuario } = useAuth()
//   const router = useRouter()

//   // Permisos para acciones
//   const [permisos, setPermisos] = useState<CasbinTypes>({
//     read: false,
//     create: false,
//     update: false,
//     delete: false,
//   })
//   const definirPermisos = async () => {
//     setPermisos(await permisoUsuario(router.pathname))
//   }

//   useEffect(() => {
//     imprimir('🔒', permisos)
//   }, [permisos])

//   useEffect(() => {
//     definirPermisos().finally()
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [estaAutenticado])

//   const [ordenCriterios, setOrdenCriterios] = useState<
//     Array<CriterioOrdenType>
//   >([
//     { campo: 'funcionario', nombre: 'Funcionario', ordenar: false },
//     { campo: 'puesto', nombre: 'Puesto', ordenar: false },
//     { campo: 'haber_Mensual', nombre: 'Haber Mensual', ordenar: false },
//     { campo: 'acciones', nombre: 'Acciones' },
//   ])

//   const { puestosData, isLoading, refresh, error } = usePuestos(
//     idGestion,
//     unidadOrganizacional?.id,
//     filtroNombre,
//     filtroEstado,
//     ordenCriterios,
//     pagina,
//     limite
//   )

//   const contenidoTabla: Array<Array<ReactNode>> = puestosData
//     ? puestosData.filas.map((puesto) => [
//         <Typography key={`${puesto.id}-nombre-funcionario`} variant={'body2'}>
//           {typeof puesto?.asignacion === 'string'
//             ? puesto?.asignacion
//             : titleUperCase(
//                 `${
//                   puesto?.asignacion?.funcionario?.nombres
//                     ? `${puesto?.asignacion?.funcionario?.nombres}
//                       ${puesto?.asignacion?.funcionario?.primerApellido}
//                       ${puesto?.asignacion?.funcionario?.segundoApellido}`
//                     : '-'
//                 }`
//               )}
//         </Typography>,
//         <Typography key={`${puesto.id}-nombre`} variant={'body2'}>
//           {`${titleUperCase(puesto?.nombre)}`}
//         </Typography>,

//         <Typography key={`${puesto.id}-haber_mensual`} variant={'body2'}>
//           {`Bs ${puesto?.escalaSalarial?.haberMensual}`}
//         </Typography>,
//         <Box key={`${puesto.id}-acciones-btn`} sx={{ display: 'flex' }}>
//           {typeof puesto.asignacion === 'string' ? (
//             <IconoTooltip
//               id={`asignarCargos-${puesto.id}`}
//               name={'Asignacion'}
//               titulo={'Asignar'}
//               color={'primary'}
//               accion={() => {
//                 imprimir(`Asignaremos`, puesto)
//                 abrirEdicion(puesto)
//               }}
//               icono={'person_add_alt_1'}
//             />
//           ) : (
//             <IconoTooltip
//               id={`asignarCargos-${puesto.id}`}
//               name={'Remover Asignacion'}
//               titulo={'Remover asignación'}
//               color={'primary'}
//               accion={() => {
//                 abrirRemoverAsignacion(puesto)
//               }}
//               icono={'person_remove_alt_1'}
//             />
//           )}
//           {typeof puesto.asignacion !== 'string' && (
//             <Tooltip title="Ver Detalles">
//               <Avatar
//                 onClick={() => {
//                   abrirDetalles(puesto)
//                 }}
//                 sx={{ cursor: 'pointer' }}
//                 key={`${puesto.id}-foto-funcionario`}
//                 src={
//                   typeof puesto?.asignacion === 'string'
//                     ? ''
//                     : URL.createObjectURL(
//                         convertBase64ToBlob(
//                           puesto?.asignacion?.funcionario?.foto
//                         )
//                       )
//                 }
//               />
//             </Tooltip>
//           )}
//         </Box>,
//       ])
//     : []

//   const acciones: Array<ReactNode> = [
//     permisos.read && (
//       <BotonBuscar
//         id={'accionFiltrarUsuarioToggle'}
//         key={'accionFiltrarUsuarioToggle'}
//         seleccionado={mostrarFiltroPuestos}
//         cambiar={setMostrarFiltroPuestos}
//       />
//     ),
//   ]

//   useEffect(() => {
//     refresh()
//     // eslint-disable-next-line react-hooks/exhaustive-deps
//   }, [unidadesOrganizacionales])

//   const paginacion = (
//     <Paginacion
//       pagina={pagina}
//       limite={limite}
//       total={puestosData?.total || 0}
//       cambioPagina={setPagina}
//       cambioLimite={setLimite}
//     />
//   )

//   return (
//     <>
//       <CustomDataTableResponsive
//         titulo={
//           unidadOrganizacional
//             ? `Puestos - ${unidadOrganizacional.sigla}`
//             : 'Puestos'
//         }
//         acciones={unidadOrganizacional ? acciones : undefined}
//         columnas={ordenCriterios}
//         cargando={isLoading}
//         cambioOrdenCriterios={setOrdenCriterios}
//         contenidoTabla={contenidoTabla}
//         error={!!error}
//         paginacion={paginacion}
//         soloCards={mostrarCardsEnTabla}
//         filtros={
//           mostrarFiltroPuestos && (
//             <FiltroPuestos
//               accionCorrecta={(filtros) => {
//                 setPagina(1)
//                 setLimite(10)
//                 setFiltroNombre(filtros.nombre)
//                 setFiltroEstado(filtros.estado)
//               }}
//               filtroNombre={filtroNombre}
//               filtroEstado={filtroEstado}
//               accionCerrar={() => {
//                 imprimir(`👀 cerrar`)
//               }}
//             />
//           )
//         }
//       />
//     </>
//   )
// }
export {}
