import { CasbinRule } from '../../src/core/authorization/entity/casbin.entity'
import { RolEnum } from '../../src/core/authorization/rol.enum'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertCasbinRules1617712857472 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const frontendRoutes: CasbinValue = {
      '/admin/usuarios': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
      },
      '/admin/parametros': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create',
      },
      '/admin/modulos': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create',
      },
      '/admin/politicas': {
        [RolEnum.ADMINISTRADOR]: 'create|read|update|delete',
      },
      '/admin/perfil': {
        [RolEnum.ADMINISTRADOR]: 'read|update',
        [RolEnum.USUARIO]: 'read|update',
        [RolEnum.RECURSOS_HUMANOS]: 'read',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.DIRECTOR]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
        [RolEnum.REVISOR]: 'read',
      },
      '/admin/home': {
        [RolEnum.ADMINISTRADOR]: 'read',
        [RolEnum.USUARIO]: 'read',
        [RolEnum.RECURSOS_HUMANOS]: 'read',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.DIRECTOR]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
        [RolEnum.REVISOR]: 'read',
      },
      '/admin/roles': {
        [RolEnum.ADMINISTRADOR]: 'read|create|update|delete',
      },
      '/admin/feriados': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/estructura-organizacional/entidades': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/permisos': {
        [RolEnum.USUARIO]: 'read|create|update|delete',
      },
      '/admin/permisos/detalle/:idPermiso': {
        [RolEnum.USUARIO]: 'read|create|update|delete',
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
      },
      '/admin/permisos/todos': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
      },
      '/admin/permisos/ordenados': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
        [RolEnum.USUARIO]: 'read|create|update|delete',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
      },
      '/admin/permisos/tipos-de-permisos': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/justificacion/tipos-de-justificacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/permisos/justificaciones': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/entidades': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
      },
      '/admin/biometricos/dispositivos': {
        [RolEnum.TECNICO]: 'read|create|update|delete',
      },
      '/admin/biometricos/usuarios': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
      },
      '/admin/asistencia/mi-asistencia': {
        [RolEnum.USUARIO]: 'read|update|create|delete',
        [RolEnum.DIRECTOR]: 'read',
      },
      '/admin/gestion-horarios': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestion-horarios/horarios': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestion-asistencias/asistencias': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
      },
      '/admin/horario': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/asistencias': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
        [RolEnum.USUARIO]: 'read|update|create|delete',
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
        [RolEnum.TECNICO]: 'read|update|create|delete',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
        [RolEnum.DIRECTOR]: 'read',
      },
      '/admin/asistencia/respaldos-salida': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/periodos': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/registros': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
        [RolEnum.TECNICO]: 'read',
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/tablas': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/marcaciones': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
        [RolEnum.TECNICO]: 'read',
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/area': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
        [RolEnum.TECNICO]: 'read',
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestion-horarios/asignacion-horarios': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'read',
      },
      '/admin/gestiones/:id/escalas-salariales': {
        [RolEnum.RECURSOS_HUMANOS]: 'read',
      },
      '/admin/gestiones/:id/unidades-organizacionales': {
        [RolEnum.RECURSOS_HUMANOS]: 'read',
      },
      '/admin/gestiones/:id/personal-eventual': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/gestiones/:id/organigramas': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update',
      },
      '/admin/gestiones/:id/regionales': {
        [RolEnum.RECURSOS_HUMANOS]: 'read',
      },
      '/admin/fecha-corte': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/fecha-corte-refrigerio': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/unidad-organizacional': {
        [RolEnum.USUARIO]: 'read',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
      },
      '/admin/personal': {
        [RolEnum.USUARIO]: 'read',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read',
        [RolEnum.INMEDIATO_SUPERIOR]: 'read',
      },
      '/admin/personal/personal': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/personal/ficha-personal': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/reportes/consolidado-asistencias': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/reportes/boleta-de-salida': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/reportes/refrigerio': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/reportes/estructura-organizacional': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/reportes/personal': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/solicitudes-aprobacion': {
        [RolEnum.INMEDIATO_SUPERIOR]: 'read|update|create|delete',
        [RolEnum.SUPERIOR_JERARQUICO]: 'read|update|create|delete',
        [RolEnum.DIRECTOR]: 'read|update|create|delete',
      },
      '/admin/aprobados': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/permisos/omisiones-marcado': {
        [RolEnum.USUARIO]: 'read|update|create|delete',
      },
      '/admin/permisos/verificacion-omisiones': {
        [RolEnum.REVISOR]: 'read|update',
      },
      '/admin/permisos/aprobacion-omisiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
      },
      '/admin/permisos/comisiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/permisos/comisiones-informe': {
        [RolEnum.USUARIO]: 'read|create|update|delete',
      },
      '/admin/token': {
        [RolEnum.ADMINISTRADOR]: 'create|read|update|delete',
      },
      '/admin/ficha-personal-user': {
        [RolEnum.USUARIO]: 'create|read|update|delete',
      },
    }

    const backendRoutes: CasbinValue = {
      '/api/autorizacion/politicas': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST|DELETE|PATCH',
      },
      '/api/autorizacion/modulos': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST|DELETE|PATCH',
      },
      '/api/autorizacion/modulos/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/autorizacion/modulos/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST|DELETE|PATCH',
      },
      '/api/autorizacion/modulos/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST|DELETE|PATCH',
      },
      '/api/autorizacion/roles': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/autorizacion/roles/todos': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
      },
      '/api/autorizacion/roles/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/autorizacion/roles/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/autorizacion/roles/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/autorizacion/roles/permitidos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/usuarios': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/usuarios/listar-nombres': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/usuarios/listar-todos': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/usuarios/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/usuarios/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/usuarios/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/usuarios/:id/restauracion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/:id/reenviar': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/listar-consultores': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/usuarios/obtener-usuario/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
        [RolEnum.USUARIO]: 'GET|POST|PATCH|DELETE',
      },
      '/api/parametros': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/parametros/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/horarios/usuario/detalle': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/horarios/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/parametros/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/parametros/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/parametros/:grupo/listado': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.TECNICO]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/parametros/:grupo/listado/tipo-empleado': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/parametros/:grupo/:estado/listado': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/autorizacion/permisos': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/usuarios/cuenta/perfil': {
        [RolEnum.TODOS]: 'GET',
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      '/api/usuarios/cuenta/contrasena': {
        [RolEnum.TODOS]: 'PATCH',
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/listar-para-permisos': {
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      '/api/usuarios/flujo-aprobacion/omisiones': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/usuarios/usuarios-con-id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/usuarios/verificar': {
        [RolEnum.ADMINISTRADOR]: 'POST',
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/usuarios/verificar-ciudadania': {
        [RolEnum.ADMINISTRADOR]: 'POST',
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/usuarios/listar/sin-puesto': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/usuarios/listar/con-puesto': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH',
        [RolEnum.USUARIO]: 'GET|POST|PATCH',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
        [RolEnum.DIRECTOR]: 'GET',
      },
      '/api/permisos/anulacion': {
        [RolEnum.USUARIO]: 'POST',
      },
      '/api/permisos/anulacion/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/permisos/omision': {
        [RolEnum.USUARIO]: 'GET|POST',
      },
      '/api/permisos/omision/:id': {
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/permisos/omision-revisor': {
        [RolEnum.REVISOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos/omision-revisor/:id': {
        [RolEnum.REVISOR]: 'PATCH',
      },
      '/api/permisos/todos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|POST',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
        [RolEnum.DIRECTOR]: 'GET|PATCH',
      },
      '/api/permisos/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|DELETE',
        [RolEnum.USUARIO]: 'PATCH|DELETE',
      },
      '/api/permisos/detalle/:idPermiso': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH',
        [RolEnum.USUARIO]: 'GET|PATCH',
      },
      '/api/permisos/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/permisos/:id/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/permisos/ordenados/:usuario/:fecha/:idHorario': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/tipos-de-permisos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
        [RolEnum.DIRECTOR]: 'GET',
      },
      '/api/permisos/tipos-de-permisos/solicitud': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/permisos/tipos-de-permisos/solicitud-omision': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
        [RolEnum.REVISOR]: 'GET',
      },
      '/api/permisos/tipos-de-permisos/todos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/tipos-de-permisos/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|DELETE',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/tipos-de-permisos/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/permisos/tipos-de-permisos/:id/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/permisos/tipo-permiso/:idPermiso/horas': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/detalle-compensacion/:usuario/:fecha': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/aprobar/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
        [RolEnum.INMEDIATO_SUPERIOR]: 'POST',
        [RolEnum.SUPERIOR_JERARQUICO]: 'POST',
        [RolEnum.DIRECTOR]: 'POST|PATCH',
      },
      '/api/permisos/observar/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.INMEDIATO_SUPERIOR]: 'PATCH',
        [RolEnum.SUPERIOR_JERARQUICO]: 'PATCH',
        [RolEnum.DIRECTOR]: 'PATCH',
      },
      // Respaldos de salida asistencia
      '/api/permisos/solicitud-salida': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE',
      },
      '/api/permisos/respaldo-salida': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/permisos/respaldo-salida/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/gestiones/unidades-organizacionales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/unidades-organizacionales/arbol/:idGestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/unidades-organizacionales/arbol/:idOrganigrama': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/unidades-organizacionales/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/unidades-organizacionales/:idGestion/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/unidades-organizacionales/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/unidades-organizacionales/:id/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/unidades-organizacionales/:id/datos-completos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/unidades-organizacionales/:id/dependientes': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/unidades-organizacionales/todo/:idGestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/unidades-organizacionales/tipo/:codigoTipo': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/unidades-organizacionales/personal': {
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/gestiones/unidades-organizacionales-activas': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/puestos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/puestos/ultimo/numeroitem/:idGestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/puestos/puestos-externos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/puestos/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|DELETE',
      },
      '/api/puestos/:idGestion/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/puestos/:id/listar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/puestos/:id/listar-todo': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/puestos/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/puestos/:id/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/puestos/:id/unidad': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/asignaciones-puestos/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|DELETE',
      },
      '/api/asignaciones-puestos/editar/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|DELETE',
      },
      '/api/asignaciones-puestos/editar-fechas/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|DELETE',
      },
      '/api/asignaciones-puestos': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/asignaciones-puestos-eventuales/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/asignaciones-puestos-eventuales': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/entidades': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/entidades/sincronizar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/escalas-salariales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/escalas-salariales/gestion/:idGestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/escalas-salariales/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/escalas-salariales/haberes-mensuales': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/organigramas': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|DELETE|PATCH',
      },
      '/api/organigramas/clonar': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/organigramas/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|DELETE|PATCH',
      },
      '/api/organigramas/:id/aprobar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/organigramas/:id/revision': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/organigramas/:id/rechazar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/organigramas/ultimo/version': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/feriados': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/feriados/verificar-fecha': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/feriados/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/feriados/nombres': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/feriados/fechas': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/feriados/departamento': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/biometricos': {
        [RolEnum.TECNICO]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/biometricos/:id': {
        [RolEnum.TECNICO]: 'PATCH|DELETE',
      },
      '/api/biometricos/:id/inactivacion': {
        [RolEnum.TECNICO]: 'PATCH',
      },
      '/api/biometricos/:id/activacion': {
        [RolEnum.TECNICO]: 'PATCH',
      },
      '/api/biometricos/usuarios': {
        [RolEnum.TECNICO]: 'GET',
      },
      '/api/horarios': {
        //[RolEnum.USUARIO]: 'GET|POST',
        //[RolEnum.ADMINISTRADOR]: 'GET|POST',
        //[RolEnum.TECNICO]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/horarios/listar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/horarios/todos': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/horarios/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/horarios/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/horarios/:grupo/listado': {
        [RolEnum.TODOS]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/asistencias': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|DELETE',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/asistencias/:id': {
        [RolEnum.TODOS]: 'GET|PATCH',
      },
      '/api/asistencias/generar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/periodos': {
        [RolEnum.TODOS]: 'GET',
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.TECNICO]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/periodos/todos': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
      },
      '/api/periodos/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/periodos/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/periodos/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/periodos/:grupo/listado': {
        [RolEnum.TODOS]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/registros': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/registros/todos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/registros/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/registros/:grupo/listado': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/tablas': {
        [RolEnum.TODOS]: 'GET|POST|PATCH|DELETE',
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.TECNICO]: 'GET|POST',
      },
      '/api/tablas/todos': {
        [RolEnum.TODOS]: 'GET|POST|PATCH|DELETE',
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
      },
      '/api/tablas/:id': {
        [RolEnum.TODOS]: 'GET|POST|PATCH|DELETE',
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/tablas/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/tablas/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/tablas/:grupo/listado': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/configuracion-sistema/cantidad-maxima-periodos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/area': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
        [RolEnum.TECNICO]: 'GET|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/asignacion-horarios/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE|PUT',
      },
      '/api/asignacion-horarios/no-asignados': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/asignacion-horarios/:id/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE|PUT',
      },
      '/api/asignacion-horarios/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE|PUT',
      },
      '/api/asignacion-horarios/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE|PUT',
      },
      '/api/asignacion-horarios/activacion-masivo': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/asignacion-horarios/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/asignacion-horarios/todo': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/asignacion-horarios': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/asignacion-horarios/usuarios-sin-horario': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/marcaciones': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      '/api/marcaciones/:id': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/marcaciones/biometrico-data-marcaciones/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/marcaciones/biometrico-data-usuario-dispositivo/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/marcaciones/obtener-por-rango-fechas': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/sincronizar-wara': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/gestiones/:id/escalas-salariales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/organigrama': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/organigrama/vista': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/organigrama/unidades': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/niveles': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/regionales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/organigrama/:idUnidadOrganizacional/puestos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/asignaciones-puestos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/:id/personal-eventual': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/biometricos-agetic': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/biometricos-agetic/huella/:idUsuario': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE|POST',
      },
      '/api/biometricos-agetic/huella': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE',
      },
      '/api/biometricos-agetic/usuario-huella': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE',
      },
      '/api/biometricos-agetic/credenciales': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/biometricos-agetic/usuario-registrado/:idUsuario': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/fechas-cortes': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|POST',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|POST',
      },
      '/api/fechas-cortes/fecha-corte-activo': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|POST',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/gestiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|POST',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/refrigerio': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|POST',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/gestiones/:gestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/fechas-cortes/periodos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/periodos-asistencia': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/sin-reporte': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/fechas-cortes/en-curso': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/fechas-cortes/actualizar-estado/:gestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/departamentos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      '/api/falta-sancion-tipo-empleado/:id': {
        [RolEnum.USUARIO]: 'GET|PATCH|POST',
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|POST',
      },
      '/api/reporte/asistencia-pdf': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/reporte/boletas-salida-pdf': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/reporte/consolidado-asistencia': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/reporte/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE',
      },
      '/api/reporte/cerrar': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/reporte/asistencia-pdf-usuario': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/reporte/boletas-salida': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/reporte/boletas-salida/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|DELETE',
      },
      '/api/reporte/respaldo-solicitud-salida': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/asistencias/resumen': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/asistencias/resumen-general': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/asistencias/atrasos/:id': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/asistencias/compensaciones': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/documentos/:nombre': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.REVISOR]: 'GET',
      },
      '/api/documentos/reporte/:nombre': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/documentos/aprobarCD/:nombre': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/documentos/verificar/:nombre': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/documentos/callback': {
        [RolEnum.CIUDADANIA_DIGITAL]: 'POST',
      },
      '/api/documentos/verificar-firma': {
        [RolEnum.USUARIO]: 'POST',
      },
      '/api/estudios-academicos/ficha-personal/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET|POST',
      },
      '/api/estudios-academicos/ficha-personal/:id/idioma': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET|POST',
      },
      '/api/experiencia-labroral/ficha-personal/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET|POST',
      },
      '/api/comisiones-oficiales/mis-comisiones': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/comisiones-oficiales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/comisiones-oficiales/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH|DELETE',
      },
      '/api/informes-viajes/:id': {
        [RolEnum.USUARIO]: 'GET|POST|PATCH|DELETE',
      },
      '/api/informes-viajes/para-mi': {
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET|POST|PATCH|DELETE',
      },
      '/api/informes-viajes': {
        [RolEnum.USUARIO]: 'GET|POST|PATCH|DELETE',
      },
      '/api/biometricos/sincronizar': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/generar-token-rol': {
        [RolEnum.ADMINISTRADOR]: 'POST',
      },
      '/api/feriados/servicio-externo/sincronizar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos/flujo/:idsolicitud': {
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/permisos/aprobados': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/estudios-academicos/ficha-personal/idioma/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/estudios-academicos/ficha-personal/academico/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/estudios-academicos/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/estudios-academicos/activarDesctivar/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE',
        [RolEnum.USUARIO]: 'DELETE',
      },
      '/api/experiencia-labroral/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/experiencia-labroral/activarDesctivar/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE',
        [RolEnum.USUARIO]: 'DELETE',
      },
      '/api/cas/ficha-personal/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET|POST',
      },
      '/api/cas/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/dato-laboral/ficha-personal/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
        [RolEnum.USUARIO]: 'GET|POST',
      },
      '/api/dato-laboral/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        [RolEnum.USUARIO]: 'PATCH',
      },
      '/api/usuarios/listar/listar-un-usuario': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/reporte/refrigerio-pdf': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/reporte/consolidado-refrigerio': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/reporte/consolidado-refrigerio/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'DELETE',
      },
      '/api/reporte/ficha-personal/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/ficha-personal': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
        [RolEnum.USUARIO]: 'POST',
      },
      '/api/parametros/:grupo/:nombre/listadoNombre': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/cas/flujo/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|GET',
        [RolEnum.USUARIO]: 'PATCH|GET',
      },
      '/api/permisos/rechazar/:id': {
        [RolEnum.SUPERIOR_JERARQUICO]: 'PATCH',
        [RolEnum.INMEDIATO_SUPERIOR]: 'PATCH',
        [RolEnum.DIRECTOR]: 'PATCH',
      },
      '/api/permisos/observar/:id/solicitud-salida': {
        [RolEnum.SUPERIOR_JERARQUICO]: 'PATCH',
        [RolEnum.INMEDIATO_SUPERIOR]: 'PATCH',
        [RolEnum.DIRECTOR]: 'PATCH',
      },
      '/api/permisos/cumple/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|GET',
      },
      '/api/justificacion/tipos-de-justificacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST|PATCH',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/justificacion/tipos-de-justificacion/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|PATCH|DELETE',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/justificacion/tipos-de-justificacion/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/justificacion/tipos-de-justificacion/:id/inactivacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/justificacion/tipos-de-justificacion/listar-todos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos/horas-solicitadas/:id': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/parametros/adjuntos': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/cas/enviados': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/:id/obtener-participantes-ultimo-ciclo': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/:id/flujo/flujo-esta-en-usuario': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/gestiones/version-wara': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/usuarios/listar/con-puesto-item': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/asignaciones-puestos/interinato': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/asignaciones-puestos/comision': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/unidades-organizacionales/listar-por-gestion/:idGestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/autorizacion/roles/roles-flujo/:nivel': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/asignaciones-puestos/historico/puesto/:idPuesto': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/escalas-salariales/listar-por-gestion/:idGestion': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos/cantidad-aprobados': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/cantidad-anulados-modificados': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos/cantidad-observadas/:tipo': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/cas/observados': {
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permisos/cantidad-derivada': {
        [RolEnum.DIRECTOR]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
      },
      '/api/permisos/cantidad-notificacion-rol': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
        [RolEnum.DIRECTOR]: 'GET',
        [RolEnum.INMEDIATO_SUPERIOR]: 'GET',
        [RolEnum.SUPERIOR_JERARQUICO]: 'GET',
        [RolEnum.REVISOR]: 'GET',
      },
      '/api/usuarios/permiso-especial-para': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permiso-especial': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST|GET|PUT',
      },
      '/api/permiso-especial/usuario': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
        [RolEnum.USUARIO]: 'GET',
      },
      '/api/permiso-especial/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/gestiones/:id/unidades-areas': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH|GET',
      },
      '/api/reporte/estructura-organizacional': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/gestiones/listar/gestiones-version': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/reporte/estructura-organizacional-pdf': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/reporte/consolidado-estructura-organizacional': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/reporte/personal': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST|GET',
      },
      '/api/reporte/personal-pdf': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/permisos/obtener-saldo-vacacion/:idPermiso': {
        [RolEnum.USUARIO]: 'GET',
      },
    }

    const registrarCasbin = async (
      valoresCasbin: CasbinValue,
      tipo: string
    ) => {
      for (const routePath of Object.keys(valoresCasbin)) {
        const rolNameList = Object.keys(valoresCasbin[routePath])
        for (const rolName of rolNameList) {
          const action = valoresCasbin[routePath][rolName]
          const datosRegistro = new CasbinRule({
            ptype: 'p',
            v0: rolName,
            v1: routePath,
            v2: action,
            v3: tipo,
          })
          await queryRunner.manager.save(datosRegistro)
        }
      }
    }

    await registrarCasbin(frontendRoutes, 'frontend')
    await registrarCasbin(backendRoutes, 'backend')
  }

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, @typescript-eslint/no-empty-function
  public async down(queryRunner: QueryRunner): Promise<void> { }
}

export type RouteItem = {
  [key: string]: string
}

export type CasbinValue = {
  [key: string]: RouteItem
}
