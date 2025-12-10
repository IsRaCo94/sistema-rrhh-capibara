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
      '/admin/perfil': {
        [RolEnum.ADMINISTRADOR]: 'read|update',
        [RolEnum.RECURSOS_HUMANOS]: 'read|update',
      },
      '/admin/home': {
        [RolEnum.ADMINISTRADOR]: 'read',
        [RolEnum.RECURSOS_HUMANOS]: 'read',
      },
      '/admin/entidad': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|create|update|delete',
      },
      '/admin/puestos': {
        [RolEnum.ADMINISTRADOR]: 'read|update|create|delete',
      },
      '/admin/gestiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestiones/:id/escalas-salariales': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestiones/:id/organigramas': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestiones/:id/regionales': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/gestiones/:id/niveles': {
        [RolEnum.RECURSOS_HUMANOS]: 'read|update|create|delete',
      },
      '/admin/token': {
        [RolEnum.ADMINISTRADOR]: 'create|read|update|delete',
      },
    }

    const backendRoutes: CasbinValue = {
      '/api/autorizacion/politicas': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST|DELETE|PATCH',
      },
      '/api/autorizacion/modulos': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST|DELETE|PATCH',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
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
      '/api/usuarios': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
      },
      '/api/usuarios/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/cuenta/ciudadania': {
        [RolEnum.ADMINISTRADOR]: 'POST',
      },
      '/api/usuarios/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/:id/restauracion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/usuarios/:id/reenviar': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/parametros': {
        [RolEnum.ADMINISTRADOR]: 'GET|POST',
      },
      '/api/parametros/:id': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/parametros/:id/activacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/parametros/:id/inactivacion': {
        [RolEnum.ADMINISTRADOR]: 'PATCH',
      },
      '/api/parametros/:grupo/listado': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/autorizacion/permisos': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/usuarios/cuenta/perfil': {
        [RolEnum.TODOS]: 'GET',
      },
      '/api/usuarios/cuenta/contrasena': {
        [RolEnum.TODOS]: 'PATCH',
      },
      '/api/admin/gestiones/:id/regionales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/admin/gestiones/:id/regionales/:idRegional': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/gestiones/:id/regionales/:idRegional/cambiar-estado': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/gestiones/:id/regionales/colores': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/admin/gestiones/:id/escalas-salariales': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/admin/gestiones/:id/escalas-salariales/:idEscalaSalarial': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/gestiones/:id/escalas-salariales/:idEscalaSalarial/cambiar-estado':
        {
          [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        },
      '/api/admin/gestiones/:id/organigrama/:idUnidadOrganizacional/puestos': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/admin/gestiones/:id/organigrama/:idUnidadOrganizacional/puestos/:idPuesto':
        {
          [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        },
      '/api/admin/gestiones/:id/organigrama/:idUnidadOrganizacional/puestos/:idPuesto/cambiar-estado':
        {
          [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        },
      '/api/admin/gestiones/:id/organigrama': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/admin/gestiones/:id/organigrama/unidades': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/admin/gestiones/:id/organigrama/vista': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/admin/gestiones/:id/organigrama/:idUnidadOrganizacional': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/gestiones/:id/organigrama/:idUnidadOrganizacional/cambiar-estado':
        {
          [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
        },
      '/api/admin/gestiones': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/admin/gestiones/:id/verificar': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/admin/gestiones/:id/activacion': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/gestiones/:id/clonar': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/admin/gestiones/:id/cambio-color': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/entidades/verificar': {
        [RolEnum.ADMINISTRADOR]: 'GET',
        [RolEnum.RECURSOS_HUMANOS]: 'GET',
      },
      '/api/admin/entidades/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/entidades': {
        [RolEnum.RECURSOS_HUMANOS]: 'POST',
      },
      '/api/admin/gestiones/:id/niveles': {
        [RolEnum.RECURSOS_HUMANOS]: 'GET|POST',
      },
      '/api/admin/gestiones/:idGestion/niveles/:id': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/admin/gestiones/:idGestion/niveles/:id/cambiar-estado': {
        [RolEnum.RECURSOS_HUMANOS]: 'PATCH',
      },
      '/api/generar-token-rol': {
        [RolEnum.ADMINISTRADOR]: 'POST',
      },
      '/api/autorizacion/roles/generacion-token': {
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      //casbin para la sincronizacion
      '/api/sincronizacion/gestion': {
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      '/api/sincronizacion/version-gestion': {
        [RolEnum.ADMINISTRADOR]: 'GET',
      },
      '/api/sincronizacion/entidad': {
        [RolEnum.ADMINISTRADOR]: 'GET',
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

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}

export type RouteItem = {
  [key: string]: string
}

export type CasbinValue = {
  [key: string]: RouteItem
}
