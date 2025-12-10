import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { Permiso } from '../entities/permiso.entity'
import {
  AbreviacionReporteRefrigerio,
  CodigoParametricas,
  Order,
  Status,
} from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { CrearTipoPermisoDto } from '../dto/crear-tipo-permiso.dto'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { ActualizarTipoPermisoDto } from '../dto/actualizar-tipo-permiso.dto'
import { PermisoJustificacion } from '../entities/permiso-justificacion.entity'
import { UnidadOrganizacional } from '../../../application/estructura-organizacional/entity'

@Injectable()
export class PermisoRepository {
  constructor(private dataSource: DataSource) {}

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .leftJoinAndSelect('permiso.permisoJustificacion', 'permisoJustificacion')
      .select([
        'permiso.id',
        'permiso.cantidad',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.tiempoTotal',
        'permiso.unidadMedida',
        'permiso.tiempoMinimo',
        'permiso.tiempoMaximo',
        'permiso.grupo',
        'permiso.aplicabilidad',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'permiso.conGoceHaberes',
        'permiso.periodo',
        'permiso.limiteTiempo',
        'permiso.adjunto',
        'permiso.lugar',
        'permiso.motivo',
        'permiso.unidoVacacion',
        'permiso.unidoFeriado',
        'permiso.estado',
        'permiso.esModificable',
        'permiso.esOmision',
        'permiso.observacion',
        'permiso.tiempoRegularizacion',
        'permiso.unidadMedidaTiempoRegularizacion',
        'permiso.propiedadesCampos',
        'permisoJustificacion.id',
        'permisoJustificacion.idJustificacion',
        'permiso.esEditable',
        'permiso.estaDentrofechaCorte',
        'permiso.esVistaSaldo',
      ])
      .orderBy('permiso.nombre', Order.ASC)
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        '(permiso.sigla ILIKE :filtro or permiso.nombre ILIKE :filtro or permiso.grupo ILIKE :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }

  async listarUnidadesAscendentes(idUnidad: string) {
    const ancestro = await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .where('unidadOrganizacional.id=:id', { id: idUnidad })
      .getOne()
    if (ancestro) {
      const result = await this.dataSource
        .getTreeRepository(UnidadOrganizacional)
        .findAncestors(ancestro)
      return result
    }
  }

  async listarUnidadesDescendentes(idUnidad: string) {
    const ancestro = await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.uuid',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idRegional',
        'unidadOrganizacional.idGestion',
        'unidadOrganizacional.idNivel',
        'unidadOrganizacional.estado',
      ])
      .where('unidadOrganizacional.id=:id', { id: idUnidad })
      .getOne()
    if (ancestro) {
      const result = await this.dataSource
        .getTreeRepository(UnidadOrganizacional)
        .findDescendants(ancestro, { relations: ['nivel'] })
      return result
    }
  }

  async listaPermisosSaldo() {
    const query = this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .select([
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.aplicabilidad',
        'permiso.es_vista_saldo',
      ])
      .where('permiso.estado=:estado', { estado: 'ACTIVO' })
      .andWhere('permiso.es_vista_saldo =:esSaldo', { esSaldo: true })
      .orderBy('permiso.nombre', Order.DESC)

    return await query.getMany()
  }

  async obtenerPermisoVacacion() {
    const query = this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .select([
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.aplicabilidad',
        'permiso.es_vista_saldo',
      ])
      .where('permiso.estado=:estado', { estado: 'ACTIVO' })
      .andWhere('permiso.sigla =:sigla', {
        sigla: AbreviacionReporteRefrigerio.VACACIONES,
      })
      .orderBy('permiso.nombre', Order.DESC)

    return await query.getOne()
  }

  async listarActivo(paginacionQueryDto: PaginacionQueryDto) {
    const { filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .select([
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',

        'permiso.grupo',
        'permiso.aplicabilidad',
      ])
      .where('permiso.estado=:estado', { estado: 'ACTIVO' })
      .orderBy('permiso.nombre', Order.ASC)

    if (filtro) {
      query.andWhere(
        '(permiso.sigla ILIKE :filtro or permiso.nombre ILIKE :filtro or permiso.grupo ILIKE :filtro)',
        {
          filtro: `%${filtro}%`,
        }
      )
    }
    return await query.getManyAndCount()
  }

  async listarParaSolicitud(
    grupoFuncionario: string[],
    esOmision: boolean,
    esRespaldoSalida: boolean
  ) {
    const query = this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .leftJoinAndSelect('permiso.permisoJustificacion', 'permisoJustificacion')
      .leftJoinAndSelect('permisoJustificacion.justificacion', 'justificacion')
      .select([
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permiso.tiempoTotal',
        'permiso.unidadMedida',
        'permiso.tiempoMinimo',
        'permiso.tiempoMaximo',
        'permiso.grupo',
        'permiso.aplicabilidad',
        'permiso.compensable',
        'permiso.porcentajeCompensable',
        'permiso.periodo',
        'permiso.limiteTiempo',
        'permiso.adjunto',
        'permiso.lugar',
        'permiso.motivo',
        'permiso.unidoVacacion',
        'permiso.unidoFeriado',
        'permiso.estado',
        'permiso.observacion',
        'permiso.esModificable',
        'permiso.tiempoRegularizacion',
        'permiso.unidadMedidaTiempoRegularizacion',
        'permiso.propiedadesCampos',
        'permisoJustificacion.id',
        'permiso.estaDentrofechaCorte',
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.esDescontableRefrigerio',
      ])
      .orderBy('permiso.nombre', Order.ASC)
      .where('permiso.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('permiso.esOmision = :esOmision', { esOmision })
      .andWhere('permiso.esRespaldoSalida = :esRespaldoSalida', {
        esRespaldoSalida,
      })
      .andWhere('permiso.grupo IN (:...grupoFuncionario)', {
        grupoFuncionario: grupoFuncionario.concat(CodigoParametricas.TODOS),
      })
    return await query.getManyAndCount()
  }

  async obtenerPorId(id: string, transaccion?: EntityManager) {
    return await (
      transaccion?.getRepository(Permiso) ??
      this.dataSource.getRepository(Permiso)
    )
      .createQueryBuilder('Permiso')
      .leftJoinAndSelect('Permiso.permisoJustificacion', 'permisoJustificacion')
      .where({ id: id })
      .getOne()
  }

  async obtenerOmisionMarcado() {
    return await this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .where('permiso.esOmision = :esOmision', { esOmision: true })
      .getMany()
  }

  async crear(tipoPermisoDto: CrearTipoPermisoDto, usuarioAuditoria: string) {
    const permiso = new Permiso({
      ...tipoPermisoDto,
      estado: Status.ACTIVE,
      usuarioCreacion: usuarioAuditoria,
    })

    return await this.dataSource.getRepository(Permiso).save(permiso)
  }

  async actualizar(
    id: string,
    tipoPermisoDto: Partial<ActualizarTipoPermisoDto>,
    usuarioAuditoria: string
  ) {
    const { ...restoDatos } = tipoPermisoDto
    const permiso: QueryDeepPartialEntity<Permiso> = new Permiso({
      ...restoDatos,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dataSource.getRepository(Permiso).update(id, permiso)
  }

  async buscarPorNombre(nombre: string) {
    const nombreMayusculas = nombre.toUpperCase()
    return await this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .where('UPPER(permiso.nombre) = :nombre', {
        nombre: nombreMayusculas,
      })
      .getOne()
  }

  async buscarPorSigla(sigla: string) {
    const siglaMayusculas = sigla.toUpperCase()
    return await this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .where('UPPER(permiso.sigla) = :sigla', { sigla: siglaMayusculas })
      .getOne()
  }

  async borrarPermisoJustificacion(id: string) {
    return await this.dataSource
      .createQueryBuilder()
      .delete()
      .from(PermisoJustificacion)
      .where('idPermiso=:id', { id })
      .execute()
  }

  async crearPermisoJustificacion(
    justificaciones: Array<PermisoJustificacion>
  ) {
    return await this.dataSource
      .createQueryBuilder()
      .insert()
      .into(PermisoJustificacion)
      .values(justificaciones)
      .execute()
  }

  async obtenerJustificacionesPorIdPermiso(idPermiso: string) {
    return await this.dataSource
      .getRepository(PermisoJustificacion)
      .createQueryBuilder('permisoJustificacion')
      .select([
        'permisoJustificacion.id',
        'permisoJustificacion.idPermiso',
        'permisoJustificacion.idJustificacion',
      ])
      .where('permisoJustificacion.idPermiso = :idPermiso', { idPermiso })
      .getMany()
  }

  async borrarJustificacionesPorIdpermisoIdsJustifiaciones(
    id: string,
    justificaciones: Array<string>
  ) {
    return await this.dataSource
      .createQueryBuilder()
      .delete()
      .from(PermisoJustificacion)
      .where('idPermiso=:id', { id })
      .andWhere('id IN (:...justificaciones)', { justificaciones })
      .execute()
  }

  async listarPermisosRefrigerio() {
    const query = this.dataSource
      .getRepository(Permiso)
      .createQueryBuilder('permiso')
      .leftJoinAndSelect('permiso.permisoJustificacion', 'permisoJustificacion')
      .leftJoinAndSelect('permisoJustificacion.justificacion', 'justificacion')
      .select([
        'permiso.id',
        'permiso.sigla',
        'permiso.nombre',
        'permisoJustificacion.id',
        'justificacion.id',
        'justificacion.nombre',
        'justificacion.esDescontableRefrigerio',
      ])
      .orderBy('permiso.nombre', Order.ASC)
      .where('permiso.estado = :estado', { estado: Status.ACTIVE })
      .andWhere(
        'justificacion.esDescontableRefrigerio = :esDescontableRefrigerio',
        {
          esDescontableRefrigerio: false,
        }
      )

    return await query.getMany()
  }
}
