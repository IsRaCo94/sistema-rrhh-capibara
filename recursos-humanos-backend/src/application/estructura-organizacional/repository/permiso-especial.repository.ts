import { Injectable, NotFoundException } from '@nestjs/common'
import { FlujoPermisoEspecial } from '../entity/permiso-especial.entity'
import { DataSource, EntityManager, In } from 'typeorm'
import { Permiso } from '../../../application/solicitud-salida/entities/permiso.entity'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { AsignacionPuesto, Puesto, UnidadOrganizacional } from '../entity'
import { Persona } from '../../../core/usuario/entity/persona.entity'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { PermisoEspecialDto } from '../dto/permiso-especial.dto'
import { UsuarioRol } from '../../../core/authorization/entity/usuario-rol.entity'
import { AsignacionPuestoRepository } from './asignacion-puesto.repository'
import { Rol } from '../../../core/authorization/entity/rol.entity'
import { Status } from '../../../common/constants'

@Injectable()
export class PermisoEspecialRepository {
  constructor(
    protected dataSource: DataSource,
    private asignacionPuestoRepository: AsignacionPuestoRepository
  ) {}
  async listarv3(idUnidadOrg: string, paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto

    const query = await this.dataSource
      .createQueryBuilder(FlujoPermisoEspecial, 'permisoEspecial')
      .leftJoinAndSelect(
        'permisoEspecial.rolPara',
        'rol',
        'permisoEspecial.idRolPara=rol.id'
      )
      .select([
        'permisoEspecial.id as "id"',
        'permisoEspecial.idUnidadOrg as "idUnidadOrg"',
        'permisoEspecial.tipoPermisos as "tipoPermisos"',
        'permisoEspecial.idRolPara as "idRolPara"',
        'permisoEspecial.idRolVia as "idRolVia"',
        'permisoEspecial.estado as "estado"',

        // 'rol.id as "id"',
        'rol.rol as "rol"',
      ])
      .addSelect((subquery) => {
        return subquery
          .select(['json_agg(row_to_json(datapermiso))::json'])
          .from((subquery) => {
            return subquery
              .select([
                'permiso.id as "idPermiso"',
                'permiso.nombre as "nombre"',
                'permiso.sigla as "sigla"',
              ])
              .from(Permiso, 'permiso')
              .where(`permiso.id = any(permisoEspecial.tipoPermisos)`)
          }, 'datapermiso')
      }, 'permisos')
      .addSelect((subquery) => {
        return subquery
          .select(['json_agg(row_to_json(dataareas))::json'])
          .from((subquery) => {
            return subquery
              .select([
                'uorg.id as "id"',
                'uorg.nombre as "nombre"',
                'uorg.sigla as "sigla"',
              ])
              .from(UnidadOrganizacional, 'uorg')
              .where(`uorg.id = any(permisoEspecial.areas)`)
          }, 'dataareas')
      }, 'areas')
      .where('permisoEspecial.idUnidadOrg=:idUnidadOrg', { idUnidadOrg })
    if (filtro) {
      query.andWhere(
        `(rol.nombre ilike '%${filtro}%' or rol.rol ilike '%${filtro}%')`
      )
    }
    query.orderBy('permisoEspecial.id', 'ASC')

    const [rawQuery, params] = query.getQueryAndParameters()
    let rawQuery1 = rawQuery
    rawQuery1 += ` LIMIT ${limite}`
    rawQuery1 += ` OFFSET ${saltar}`
    const rawResult = await this.dataSource.query(rawQuery1, params)
    const total = await query.getCount()
    return { filas: rawResult, total }
  }

  async add(data: FlujoPermisoEspecial, tx: EntityManager) {
    return await tx.save(FlujoPermisoEspecial, data)
  }
  async update(data: PermisoEspecialDto, idUsuario: string, tx: EntityManager) {
    return await tx.update(
      FlujoPermisoEspecial,
      { id: data.id },
      {
        idUnidadOrg: data.idUnidadOrg,
        tipoPermisos: data.tipoPermisos,
        areas: data.areas,
        estado: data.estado,
        idRolPara: data.idRolPara,
        idRolVia: data.idRolVia ? data.idRolVia : null,
        fechaModificacion: new Date(),
        usuarioModificacion: idUsuario,
      }
    )
  }
  async getPermisoUsuario(idUsuario: string) {
    const estados = [Status.ACTIVE, Status.AUSENTE]
    const unidadOrgItem = await this.dataSource.manager.find(
      UnidadOrganizacional,
      {
        select: {
          id: true,
          idOrganismoPadre: true,
          nombre: true,
          puestos: {
            id: true,
            nombre: true,
            asignacionesPuestos: {
              id: true,
              idPuesto: true,
              idUsuario: true,
              idUnidadComision: true,
            },
          },
        },
        relations: {
          puestos: {
            asignacionesPuestos: true,
          },
        },
        where: {
          // permisoEspecial: true,
          puestos: {
            asignacionesPuestos: {
              idUsuario,
              estado: In(estados),
            },
          },
        },
      }
    )

    let idPadres: string[] = []
    // :TODO -- Analizar en caso de jefaturas
    if (
      unidadOrgItem.length &&
      unidadOrgItem !== null &&
      unidadOrgItem[0].puestos &&
      unidadOrgItem[0].puestos[0] &&
      unidadOrgItem[0].puestos[0].asignacionesPuestos &&
      unidadOrgItem[0].puestos[0].asignacionesPuestos[0] &&
      unidadOrgItem[0].puestos[0].asignacionesPuestos[0].idUnidadComision !==
        null
    ) {
      idPadres.push(
        unidadOrgItem[0].puestos[0].asignacionesPuestos[0].idUnidadComision
      )
    } else {
      idPadres = unidadOrgItem.map((d) => d.id)
    }

    const unidadOrgEventual = await this.dataSource.manager.find(
      UnidadOrganizacional,
      {
        select: {
          id: true,
          idOrganismoPadre: true,
          nombre: true,
          puestosEventuales: {
            id: true,
            nombre: true,
            asignacionPuestoEventual: {
              id: true,
              idPuestoEventual: true,
              idUsuario: true,
            },
          },
        },
        relations: {
          puestosEventuales: {
            asignacionPuestoEventual: true,
          },
        },
        where: {
          // permisoEspecial: true,
          puestosEventuales: {
            asignacionPuestoEventual: {
              idUsuario,
              estado: Status.ACTIVE,
            },
          },
        },
      }
    )

    const idPadresEventual = unidadOrgEventual.map((d) => d.id)

    const ids = [...idPadres, ...idPadresEventual]
    if (ids && ids.length === 0)
      throw new NotFoundException('No tienes una puesto y unidad asignado')
    const ascendentes =
      await this.asignacionPuestoRepository.listarUnidadesAscendentes(
        ids[0] ?? ''
      )
    // console.log('🔥 ascendetes', ascendentes)

    const lIdAscendentes = ascendentes?.map((d) => d.id)
    if (lIdAscendentes && lIdAscendentes.length === 0)
      throw new NotFoundException('No tienes una puesto y unidad asignado')

    const permisosEspeciales2 = this.dataSource
      .createQueryBuilder(FlujoPermisoEspecial, 'flujo')
      .select([
        'flujo.id as "id"',
        'flujo.tipoPermisos as "tipoPermisos"',
        'flujo.idRolPara as "idRolPara"',
      ])
      .addSelect((subquery) => {
        return subquery
          .select([
            'json_agg(row_to_json(datoadicional))::json as "datoAdicional"',
          ])
          .from((subquery) => {
            return subquery
              .select([
                'persona.id as "id"',
                'persona.nombres as "nombres"',
                'persona.primerApellido as "primerApellido"',
                'persona.segundoApellido as "segundoApellido"',
                'usuario.id as "idUsuario"',
                'asig_puesto.estado as "estadoAsignacion"',
                'asig_puesto.id as "idAsignacionPuesto"',
                'usuarioRol.id as "idUsuarioRol"',
                // 'usuario.id as "userID"',
                // 'asig_puesto',
                'puesto.nombre as "puesto"',
                'rol.rol as "rol"',
              ])
              .from(Persona, 'persona')
              .innerJoin(
                Usuario,
                'usuario',
                'persona.id=usuario.idPersona AND usuario.id <>:idUsuario',
                { idUsuario }
              )
              .innerJoin(
                UsuarioRol,
                'usuarioRol',
                'usuario.id=usuarioRol.idUsuario and usuarioRol.estado=:estadoUsuarioRol',
                { estadoUsuarioRol: 'ACTIVO' }
              )
              .innerJoin(
                Rol,
                'rol',
                'usuarioRol.idRol=rol.id and rol.id=flujo.idRolPara and rol.estado=:rolEstado',
                { rolEstado: 'ACTIVO' }
              )
              .innerJoin(
                AsignacionPuesto,
                'asig_puesto',
                'usuario.id=asig_puesto.idUsuario and asig_puesto.estado=:estadoAsig AND asig_puesto.idUsuarioRol=usuarioRol.id', //
                { estadoAsig: 'ACTIVO' }
              )
              .innerJoin(
                Puesto,
                'puesto',
                'asig_puesto.idPuesto=puesto.id and puesto.idUnidadOrganizacional in (:...idsOrg)',
                { idsOrg: lIdAscendentes }
              )
            //   .where('datoAdicional.idSolicitud=solicitud.id')
          }, 'datoadicional')
      }, 'personas')
      // .where('flujo.idUnidadOrg in (:...values)', { values: ids })
      // .where(':areas=ANY(flujo.areas)', { areas: ids })// existen todos los elementos del ids en flujo.areas
      .where('flujo.areas && :areas AND flujo.idUnidadOrg IN(:...areas)', {
        areas: lIdAscendentes,
      }) // existe al menos un elemento del ids en flujo.areas

    return await permisosEspeciales2
      .andWhere('flujo.estado = :estado', { estado: 'ACTIVO' })
      .orderBy('flujo.idUnidadOrg', 'ASC')
      .getRawMany()
  }
  async eliminarPermisoEspecial(
    idPermisoEspecial: string,
    idUsuario: string,
    tx: EntityManager
  ) {
    // return await this.dataSource.getRepository(FlujoPermisoEspecial).delete(id)
    return await tx.delete(FlujoPermisoEspecial, { id: idPermisoEspecial })
  }
}
