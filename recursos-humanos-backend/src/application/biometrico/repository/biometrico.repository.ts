import { Usuario } from './../../../core/usuario/entity/usuario.entity'
import { PaginacionQueryDto } from './../../../common/dto/paginacion-query.dto'
import { BiometricoEstado } from './../entity/biometrico.entity'
import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { CrearBiometricoDto } from '../dto/crear-biometrico.dto'
import { Biometrico } from '../entity/biometrico.entity'
import {
  Order,
  TiposBiometricos,
  EstadosBiometrico,
  Status,
} from '../../../common/constants'
import { ObtenerListaBiometricoFiltro } from '../dto/obtener-lista-biometricos.dto'
import { EncriptacionService } from '../../../common/lib/encriptacion.service'
import { BiometricoUsuario } from '../../../core/usuario/entity/biometrico-usuario.entity'
import { FiltrosBiometricosUsuarioDto } from '../dto/filtros-biometricos-usuario.dto'
import { Huella } from 'src/core/usuario/entity/huella.entity'

@Injectable()
export class BiometricoRepository {
  constructor(private dataSource: DataSource) {}

  async listar(
    paginacionQueryDto: ObtenerListaBiometricoFiltro
  ): Promise<[any[], number]> {
    const { limite, saltar, filtro, estado, tipo } = paginacionQueryDto

    const countsMap = await this.dataSource
      .getRepository(BiometricoUsuario)
      .createQueryBuilder('biometricoUsuario')
      .select('biometricoUsuario.idBiometrico', 'id')
      .addSelect('COUNT(biometricoUsuario.idUsuario)', 'count')
      .groupBy('biometricoUsuario.idBiometrico')
      .getRawMany()
      .then(
        (results) =>
          new Map(results.map((item) => [item.id, Number(item.count)]))
      )

    const query = this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.tipo',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.estado',
        'biometrico.usuario',
        'biometrico.puerto',
        'biometrico.contrasenia',
      ])
      .where('biometrico.estado IN (:...estado)', {
        estado: estado || [BiometricoEstado.ACTIVE, BiometricoEstado.INACTIVE],
      })
      .take(limite)
      .skip(saltar)
      .orderBy('biometrico.nombre', 'ASC')

    if (tipo) query.andWhere('biometrico.tipo = :tipo', { tipo })

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('biometrico.nombre ILIKE :filtro', {
            filtro: `%${filtro}%`,
          })
            .orWhere('biometrico.url ILIKE :filtro', { filtro: `%${filtro}%` })
            .orWhere('biometrico.modelo ILIKE :filtro', {
              filtro: `%${filtro}%`,
            })
            .orWhere('biometrico.ubicacion ILIKE :filtro', {
              filtro: `%${filtro}%`,
            })
        })
      )
    }

    return query.getManyAndCount().then(([entities, count]) => {
      const data = entities.map((entity) => ({
        ...entity,
        cantidadUsuarios: countsMap.get(entity.id) || 0,
      }))

      return [data, count]
    })
  }

  async obtenerBiometricosPorEstadoTipo(estado: string, tipo: string) {
    return await this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.puerto',
        'biometrico.usuario',
        'biometrico.contrasenia',
      ])
      .where('biometrico.tipo = :tipo', { tipo: tipo })
      .andWhere('biometrico.estado = :estado', { estado: estado })
      .getMany()
  }

  async verificarRegistroHuella(idUsuario: string) {
    const huella = await this.dataSource
      .getRepository(Huella)
      .createQueryBuilder('huella')
      .select(['huella.id', 'huella.idUsuario'])
      .where('huella.idUsuario = :idUsuario', { idUsuario: idUsuario })
      .andWhere('huella.estado = :estado', { estado: Status.ACTIVE })
      .getOne()

    return !!huella
  }

  async listarUsuariosActivosEnBiometricos(
    paginacionQueryDto: PaginacionQueryDto
  ) {
    const { limite, saltar, filtro } = paginacionQueryDto
    const query = await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'usuario.id',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
      ])
      .where('usuario.estado = :estado', { estado: 'ACTIVO' })
      .orderBy('persona.id', Order.DESC)
      .take(limite)
      .skip(saltar)

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('usuario.usuario ilike :filtro', { filtro: `%${filtro}%` })
          qb.orWhere('persona.nroDocumento ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.nombres ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.primerApellido ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.segundoApellido ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    return query.getManyAndCount()
  }

  async crear(
    crearBiometricoDto: CrearBiometricoDto,
    usuarioAuditoria: string,
    entityManager: EntityManager
  ) {
    const contrasenaEncriptada = EncriptacionService.encriptarText(
      crearBiometricoDto.contrasenia
    )
    const biometrico = new Biometrico({
      nombre: crearBiometricoDto.nombre,
      url: crearBiometricoDto.url,
      puerto: crearBiometricoDto.puerto,
      tipo: crearBiometricoDto.tipo,
      modelo: crearBiometricoDto.modelo,
      usuario: crearBiometricoDto.usuario,
      contrasenia: contrasenaEncriptada,
      ubicacion: crearBiometricoDto.ubicacion,
      usuarioCreacion: usuarioAuditoria,
    })
    return await entityManager.getRepository(Biometrico).save(biometrico)
  }

  async actualizar(
    id: string,
    bimetrico: Partial<Biometrico>,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<Biometrico> = new Biometrico({
      ...bimetrico,
      usuarioModificacion: usuarioAuditoria,
    })
    return await this.dataSource
      .getRepository(Biometrico)
      .update(id, datosActualizar)
  }

  async buscarPorId(idbiometrico: string) {
    return await this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.puerto',
        'biometrico.usuario',
        'biometrico.contrasenia',
        'biometrico.tipo',
      ])
      .where('biometrico.id = :idbiometrico', { idbiometrico: idbiometrico })
      .getOne()
  }

  async buscarActivoPorId(idbiometrico: string) {
    return await this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.puerto',
        'biometrico.usuario',
        'biometrico.contrasenia',
        'biometrico.tipo',
      ])
      .where('biometrico.id = :idbiometrico', { idbiometrico: idbiometrico })
      .andWhere('biometrico.estado = :estado', {
        estado: EstadosBiometrico.ACTIVE,
      })
      .getOne()
  }

  async buscarPorIdX(idbiometrico: string) {
    return await this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select(['biometrico.id', 'biometrico.nombre', 'biometrico.url'])
      .where('biometrico.id = :idbiometrico', { idbiometrico: idbiometrico })
      .getOne()
  }

  async usuariosSinRegistroParaBiometricos() {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoin('usuario.dispositivoUsuario', 'dispositivoUsuario')
      .select(['usuario.id'])
      .where('usuario.estado = :estado', { estado: 'ACTIVO' })
      .andWhere('dispositivoUsuario.id is null')
      .getMany()
  }

  async usuariosParaRegistrarEnBiometricos() {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .innerJoin('usuario.dispositivoUsuario', 'dispositivoUsuario')
      .getMany()
  }

  async obtenerBiometricosActivos() {
    return this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.estado',
        'biometrico.contrasenia',
        'biometrico.usuario',
      ])
      .where('biometrico.estado = :estado', { estado: 'ACTIVO' })
      .getMany()
  }

  async obtenerBiometricosActivosv2(tx: EntityManager) {
    return tx
      .createQueryBuilder(Biometrico, 'biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.estado',
        'biometrico.contrasenia',
        'biometrico.usuario',
      ])
      .where('biometrico.estado = :estado', { estado: 'ACTIVO' })
      .getMany()
  }

  async obtenerBiometricosActivosPorIds(ids: string[]) {
    return this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.puerto',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.estado',
        'biometrico.contrasenia',
        'biometrico.usuario',
      ])
      .where('biometrico.id in (:...ids) and biometrico.estado = :estado', {
        ids,
        estado: EstadosBiometrico.ACTIVE,
      })
      .getMany()
  }

  async obtenerBiometricosActivosPorTipoIds(
    tipo: TiposBiometricos,
    idsBiometricos: string[]
  ) {
    return this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.puerto',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.estado',
        'biometrico.contrasenia',
        'biometrico.usuario',
      ])
      .where(
        'biometrico.id in (:...idsBiometricos) AND biometrico.estado = :estado AND tipo = :tipo',
        {
          idsBiometricos,
          estado: EstadosBiometrico.ACTIVE,
          tipo: tipo,
        }
      )
      .getMany()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async buscarPorIdSinEstado(idBiometrico: string) {
    return await this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .select(['biometrico.url'])
      .where('id = :idBiometrico', { idBiometrico: idBiometrico })
      .getOne()
  }

  async eliminar(idBiometrico: string, usuarioAuditoria: string) {
    return this.dataSource.getRepository(Biometrico).update(idBiometrico, {
      estado: EstadosBiometrico.ELIMINADO,
      transaccion: 'ELIMINAR',
      usuarioModificacion: usuarioAuditoria,
      fechaModificacion: new Date(),
    })
  }

  async listarBiometricos(paginacionQueryDto: ObtenerListaBiometricoFiltro) {
    const { limite, saltar } = paginacionQueryDto
    return await this.dataSource
      .createQueryBuilder(Biometrico, 'biometrico')
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.puerto',
      ])
      .where('biometrico.estado = :estado', {
        estado: EstadosBiometrico.ACTIVE,
      })
      .andWhere('biometrico.tipo = :tipo', {
        tipo: TiposBiometricos.AGETIC,
      })
      .take(limite)
      .skip(saltar)
      .getManyAndCount()
  }

  async biometricosEnLinea(id: string) {
    return await this.dataSource
      .createQueryBuilder(Biometrico, 'biometrico')
      .select([
        'biometrico.id',
        'biometrico.usuario',
        'biometrico.nombre',
        'biometrico.url',
        'biometrico.modelo',
        'biometrico.ubicacion',
        'biometrico.tipo',
        'biometrico.puerto',
        'biometrico.contrasenia',
        'biometrico.ubicacion',
      ])
      .where('biometrico.estado = :estado', {
        estado: EstadosBiometrico.ACTIVE,
      })
      .andWhere('biometrico.id = :id', { id })
      .getOne()
  }

  async obtenerEstadosActivosHuellaUsuarioBiometrico(id: string) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id'])
      .addSelect((subquery) => {
        return subquery
          .select(['count(1)as cantidadBiometrico'])
          .from(Biometrico, 'biometrico')
          .where('biometrico.estado = :estado', {
            estado: EstadosBiometrico.ACTIVE,
          })
      }, 'biometricos')
      .addSelect((subquery) => {
        return subquery
          .select(['count(1)as cantBiometricoUsuario'])
          .from(BiometricoUsuario, 'biometricoUsuario')
          .where('biometricoUsuario.estado = :estado', {
            estado: EstadosBiometrico.ACTIVE,
          })
          .andWhere('biometricoUsuario.idUsuario = :id', { id })
      }, 'biometricosUsuarios')
      .where('usuario.estado = :estado', { estado: EstadosBiometrico.ACTIVE })
      .andWhere('usuario.id = :id', { id })

    return await query.getRawMany()
  }

  async obtenerBiometricosUsuarios(params: FiltrosBiometricosUsuarioDto) {
    const { id, tipo, limite, filtro, saltar } = params
    const query = this.dataSource
      .getRepository(Biometrico)
      .createQueryBuilder('biometrico')
      .leftJoinAndSelect(
        'biometrico.usuarios',
        'usuariosBiometrico',
        'usuariosBiometrico.idBiometrico = biometrico.id AND usuariosBiometrico.idUsuario = :id and usuariosBiometrico.estado = :estadoUsuarioBiometrico',
        { id: id, estadoUsuarioBiometrico: EstadosBiometrico.ACTIVE }
      )
      .select([
        'biometrico.id',
        'biometrico.nombre',
        'biometrico.modelo',
        'biometrico.url',
        'biometrico.ubicacion',
        'biometrico.estado',
        'biometrico.tipo',
        'biometrico.puerto',
        'usuariosBiometrico.id',
        'usuariosBiometrico.idUsuario',
        'usuariosBiometrico.estado',
      ])
      .where('biometrico.estado = :estado', {
        estado: EstadosBiometrico.ACTIVE,
      })
    if (filtro) {
      query.andWhere(
        `(biometrico.nombre ILIKE :filtro OR biometrico.ubicacion ILIKE :filtro OR biometrico.modelo ILIKE :filtro)`,
        { filtro: `%${filtro}%` }
      )
    }
    if (tipo) {
      query.andWhere(`(biometrico.tipo = :tipo)`, { tipo: tipo })
    }
    query.take(limite).skip(saltar)
    return await query.getManyAndCount()
  }
}
