import {
  Modulo,
  Propiedades,
} from '../../src/core/authorization/entity/modulo.entity'
import { MigrationInterface, QueryRunner } from 'typeorm'
import { Transaccion, USUARIO_SISTEMA } from '../../src/common/constants'

export class modulo1611497480901 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      // MENU SECCION PRINCIPAL
      {
        nombre: 'Principal',
        url: '/principal',
        label: 'Principal',
        propiedades: {
          icono: 'home',
          descripcion: 'Sección principal',
          orden: 1,
        },
        subMenus: [
          {
            nombre: 'inicio',
            url: '/admin/home',
            label: 'Inicio',
            propiedades: {
              icono: 'insert_chart',
              descripcion:
                'Vista de bienvenida con informacion rapida del sistema',
              orden: 1,
            },
          },
          {
            nombre: 'perfil',
            url: '/admin/perfil',
            label: 'Perfil',
            propiedades: {
              icono: 'assignment_ind',
              descripcion:
                'Información del perfil de usuario que inicio sesión',
              orden: 2,
            },
          },
          {
            nombre: 'Ficha Personal',
            url: '/admin/ficha-personal-user',
            label: 'Ficha Personal',
            propiedades: {
              icono: 'folder_shared',
              descripcion: 'Mi ficha de Personal',
              orden: 3,
            },
          },
        ],
      },
      // MENU SECCION CONFIGURACIONES
      {
        nombre: 'configuraciones',
        url: '/configuraciones',
        label: 'Configuración',
        propiedades: {
          icono: 'settings',
          descripcion: 'Sección de configuraciones',
          orden: 2,
        },
        subMenus: [
          {
            nombre: 'usuarios',
            url: '/admin/usuarios',
            label: 'Usuarios',
            propiedades: {
              icono: 'manage_accounts',
              descripcion: 'Control de usuarios del sistema',
              orden: 1,
            },
          },
          {
            nombre: 'parametros',
            url: '/admin/parametros',
            label: 'Parámetros',
            propiedades: {
              icono: 'tune',
              descripcion: 'Parámetros generales del sistema',
              orden: 2,
            },
          },
          {
            nombre: 'modulos',
            url: '/admin/modulos',
            label: 'Módulos',
            propiedades: {
              icono: 'widgets',
              descripcion: 'Gestión de módulos',
              orden: 3,
            },
          },
          {
            nombre: 'politicas',
            url: '/admin/politicas',
            label: 'Políticas',
            propiedades: {
              icono: 'verified_user',
              descripcion: 'Control de permisos para los usuarios',
              orden: 4,
            },
          },
          {
            nombre: 'rol',
            url: '/admin/roles',
            label: 'Roles',
            propiedades: {
              icono: 'admin_panel_settings',
              descripcion: 'Control de roles para los usuarios',
              orden: 5,
            },
          },
          {
            nombre: 'entidades',
            url: '/admin/entidades',
            label: 'Entidad',
            propiedades: {
              icono: 'apartment',
              descripcion: 'Gestión datos de Entidad',
              orden: 6,
            },
          },
          {
            nombre: 'gestiones',
            url: '/admin/gestiones',
            label: 'Gestiones',
            propiedades: {
              icono: 'calendar_month',
              descripcion: 'Gestiones y versiones',
              orden: 7,
            },
          },
          {
            nombre: 'feriados',
            url: '/admin/feriados',
            label: 'Feriados',
            propiedades: {
              icono: 'event',
              descripcion: 'Gestión de feriados',
              orden: 8,
            },
          },
          {
            nombre: 'permisos',
            url: '/admin/permisos/tipos-de-permisos',
            label: 'Permisos',
            propiedades: {
              icono: 'content_paste',
              descripcion: 'Registro de tipos de permisos',
              orden: 9,
            },
          },
          // {
          //   nombre: 'faltas-sanciones-configuracion',
          //   url: '/admin/sanciones/falta-sancion-configuracion',
          //   label: 'Faltas y Sanciones',
          //   propiedades: {
          //     icono: 'content_paste',
          //     descripcion: 'Configuración de Faltas Sanciones',
          //     orden: 10,
          //   },
          // },
          {
            nombre: 'justificacion',
            url: '/admin/justificacion/tipos-de-justificacion',
            label: 'Justificaciones',
            propiedades: {
              icono: 'receipt_long',
              descripcion: 'Registro tipos de justificación',
              orden: 11,
            },
          },
          {
            nombre: 'periodos-cierre-asistencia',
            url: '/admin/fecha-corte',
            label: 'Periodos Cierre Asistencia',
            propiedades: {
              icono: 'free_cancellation',
              descripcion: 'Configuración de periodos de cierre',
              orden: 12,
            },
          },
          {
            nombre: 'periodos-cierre-refrigerio',
            url: '/admin/fecha-corte-refrigerio',
            label: 'Periodos Cierre Refrigerio',
            propiedades: {
              icono: 'playlist_add_check',
              descripcion: 'Configuración de periodos de refrigerio',
              orden: 13,
            },
          },
          {
            nombre: 'generar token',
            url: '/admin/token',
            label: 'Generar Token',
            propiedades: {
              icono: 'key_vertical',
              descripcion: 'Generación de token',
              orden: 1,
            },
          },
        ],
      },
      // MENU SECCION PERSONAL
      {
        nombre: 'personal',
        url: '/personal',
        label: 'Personal',
        propiedades: {
          icono: 'contacts',
          descripcion: 'Sección de personal.',
          orden: 3,
        },
        subMenus: [
          {
            nombre: 'personal',
            url: '/admin/personal/personal',
            label: 'Personal',
            propiedades: {
              icono: 'group',
              descripcion: 'Administración de personal',
              orden: 1,
            },
          },
        ],
      },
      // MENU SECCION BIOMÉTRICOS
      {
        nombre: 'biometricos',
        url: '/biometricos',
        label: 'Biometricos',
        propiedades: {
          icono: 'fingerprint',
          descripcion: 'Sección de biométricos',
          orden: 4,
        },
        subMenus: [
          {
            nombre: 'dispositivos',
            url: '/admin/biometricos/dispositivos',
            label: 'Dispositivos',
            propiedades: {
              icono: 'chrome_reader_mode',
              descripcion: 'Administración de dispositivos biométricos',
              orden: 1,
            },
          },
        ],
      },
      //MENU MODULO PERMISOS
      {
        nombre: 'Permisos',
        url: '/permisos',
        label: 'Permisos',
        propiedades: {
          icono: 'description',
          descripcion: 'Sección de permisos',
          orden: 5,
        },
        subMenus: [
          {
            nombre: 'solicitudes-salida',
            url: '/admin/permisos',
            label: 'Solicitudes',
            propiedades: {
              icono: 'pending_actions',
              descripcion: 'Administración de solicitudes de salida.',
              orden: 1,
            },
          },
          {
            nombre: 'solicitudes-aprobacion',
            url: '/admin/solicitudes-aprobacion',
            label: 'Solicitudes de Aprobación',
            propiedades: {
              icono: 'task',
              descripcion: 'Aprobación de solicitudes de salida',
              orden: 2,
            },
          },
          {
            nombre: 'aprobados',
            url: '/admin/aprobados',
            label: 'Aprobados',
            propiedades: {
              icono: 'feed',
              descripcion: 'Solicitudes de salida aprobados.',
              orden: 3,
            },
          },
          {
            nombre: 'omisiones-marcado',
            url: '/admin/permisos/omisiones-marcado',
            label: 'Omisiones de Marcado',
            propiedades: {
              icono: 'sports',
              descripcion: 'Omisiones de Marcado de Asistencia.',
              orden: 4,
            },
          },
          {
            nombre: 'verificaciones-omision',
            url: '/admin/permisos/verificacion-omisiones',
            label: 'Verificación de Omisiones',
            propiedades: {
              icono: 'feed',
              descripcion: 'Verificación de Omisiones de Marcado',
              orden: 5,
            },
          },
          {
            nombre: 'aprobacion-omision',
            url: '/admin/permisos/aprobacion-omisiones',
            label: 'Aprobación de Omisiones',
            propiedades: {
              icono: 'feed',
              descripcion: 'Aprobación de Omisiones de Marcado',
              orden: 7,
            },
          },
          // {
          //   nombre: 'comisiones-oficiales',
          //   url: '/admin/permisos/comisiones',
          //   label: 'Comisiones Oficiales',
          //   propiedades: {
          //     icono: 'airplane_ticket_outlined',
          //     descripcion: 'Comisión Oficial',
          //     orden: 9,
          //   },
          // },
          // {
          //   nombre: 'mis-comisiones-oficiales',
          //   url: '/admin/permisos/mis-comisiones',
          //   label: 'Comisiones e Informes de Viaje',
          //   propiedades: {
          //     icono: 'airplane_ticket_outlined',
          //     descripcion:
          //       'Mis Comisiones Oficiales asignadas e Informes de viaje',
          //     orden: 10,
          //   },
          // },
          // {
          //   nombre: 'informes-viajes',
          //   url: '/admin/permisos/informes-viajes',
          //   label: 'Informes de Viaje',
          //   propiedades: {
          //     icono: 'summarize_outlined',
          //     descripcion: 'Informes de los viajes de comisiones',
          //     orden: 11,
          //   },
          // },
        ],
      },
      // MENU ASISTENCIA
      {
        nombre: 'asistencia',
        url: '/asistencia',
        label: 'Asistencia',
        propiedades: {
          icono: 'diversity_3',
          descripcion: 'Sección de Asistencia',
          orden: 6,
        },
        subMenus: [
          {
            nombre: 'mi-asistencia',
            url: '/admin/asistencia/mi-asistencia',
            label: 'Asistencia',
            propiedades: {
              icono: 'recent_actors',
              descripcion: 'Mi Asistencia',
              orden: 1,
            },
          },
        ],
      },
      // MENU GESTION HORARIOS
      {
        nombre: 'gestion-horarios',
        url: '/gestion-horarios',
        label: 'Horarios',
        propiedades: {
          icono: 'browse_gallery',
          descripcion: 'Gestión de Horarios',
          orden: 7,
        },
        subMenus: [
          {
            nombre: 'horarios',
            url: '/admin/gestion-horarios/horarios',
            label: 'Horarios',
            propiedades: {
              icono: 'watch_later',
              descripcion: 'Gestión de Horarios',
              orden: 1,
            },
          },
          {
            nombre: 'asignacion-horarios',
            url: '/admin/gestion-horarios/asignacion-horarios',
            label: 'Asignaciones',
            propiedades: {
              icono: 'work_history',
              descripcion: 'Gestión de Asignación de Horarios',
              orden: 2,
            },
          },
        ],
      },
      // MENU GESTION ASISTENCIAS
      {
        nombre: 'gestion-asistencias',
        url: '/gestion-asistencias',
        label: 'Asistencias',
        propiedades: {
          icono: 'diversity_3',
          descripcion: 'Sección de Gestión de Asistencias',
          orden: 8,
        },
        subMenus: [
          {
            nombre: 'Asistencias',
            url: '/admin/gestion-asistencias/asistencias',
            label: 'Asistencias',
            propiedades: {
              icono: 'recent_actors',
              descripcion: 'Control de Asistencia',
              orden: 1,
            },
          },
          {
            nombre: 'respaldos-salida',
            url: '/admin/asistencia/respaldos-salida',
            label: 'Respaldos de Salida',
            propiedades: {
              icono: 'app_registration',
              descripcion: 'Registro de Respaldo de Asistencia',
              orden: 2,
            },
          },
        ],
      },
      // MENU REPORTES
      {
        nombre: 'reportes',
        url: '/reportes',
        label: 'Reportes',
        propiedades: {
          icono: 'equalizer',
          descripcion: 'Generador de reportes',
          orden: 9,
        },
        subMenus: [
          {
            nombre: 'Consolidado de Asistencia',
            url: '/admin/reportes/consolidado-asistencias',
            label: 'Consolidado de Asistencia',
            propiedades: {
              icono: 'contact_page',
              descripcion: 'Reportes de asistencias',
              orden: 1,
            },
          },
          {
            nombre: 'boletas-de-salidas-y-otros',
            url: '/admin/reportes/boleta-de-salida',
            label: 'Boletas de Salidas y Otros',
            propiedades: {
              icono: 'assignment',
              descripcion: 'Emisión de boletas de salida de asistencia y otros',
              orden: 2,
            },
          },
          {
            nombre: 'Refrigerio',
            url: '/admin/reportes/refrigerio',
            label: 'Refrigerios',
            propiedades: {
              icono: 'receipt_long',
              descripcion: 'Refrigerios',
              orden: 3,
            },
          },
          {
            nombre: 'Estructura Organizacional',
            url: '/admin/reportes/estructura-organizacional',
            label: 'Estructura Organizacional',
            propiedades: {
              icono: 'lan',
              descripcion: 'Estructura Organizacional',
              orden: 4,
            },
          },
          {
            nombre: 'Personal',
            url: '/admin/reportes/personal',
            label: 'Personal de la institución',
            propiedades: {
              icono: 'recent_actors',
              descripcion: 'Personal',
              orden: 5,
            },
          },
        ],
      },
    ]

    for (const item of items) {
      const propiedades: Propiedades = {
        icono: item.propiedades.icono,
        orden: item.propiedades.orden,
        descripcion: item.propiedades.descripcion,
      }
      const modulo = await queryRunner.manager.save(
        new Modulo({
          nombre: item.nombre,
          url: item.url,
          label: item.label,
          propiedades: propiedades,
          transaccion: Transaccion.SEMILLA,
          usuarioCreacion: USUARIO_SISTEMA,
        })
      )
      for (const subMenu of item.subMenus) {
        const propiedad: Propiedades = {
          icono: subMenu.propiedades.icono,
          descripcion: subMenu.propiedades.descripcion,
          orden: subMenu.propiedades.orden,
        }
        await queryRunner.manager.save(
          new Modulo({
            nombre: subMenu.nombre,
            url: subMenu.url,
            label: subMenu.label,
            idModulo: modulo.id,
            propiedades: propiedad,
            transaccion: Transaccion.SEMILLA,
            usuarioCreacion: USUARIO_SISTEMA,
          })
        )
      }
    }
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
