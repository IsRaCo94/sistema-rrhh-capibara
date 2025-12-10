import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { Saldos } from '../entities/saldo.entity'
import {
  Order,
  Status,
  TiposMovimientosItem,
  GESTIONES_ANTERIORES_PERMITIDAS,
} from '../../../common/constants'
import { CrearSaldoPermisoDto } from '../dto/crear-saldo-permiso.dto'
import { Usuario } from '../../../core/usuario/entity/usuario.entity'
import { DatoLaboral } from '../../../application/ficha-personal/entities/dato-laboral.entity'

@Injectable()
export class SaldoRepository {
  constructor(private dataSource: DataSource) {}

  async obtenerSaldosDeUnUsuarioPorUnTipoDePermisoDeNGestiones(
    idUsuario: string,
    idTipoPermiso: string,
    gestiones: number[],
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    )
      .createQueryBuilder('saldos')
      .innerJoin('saldos.permiso', 'permiso')
      .innerJoin('saldos.usuario', 'usuario')
      .select([
        'saldos.id',
        'saldos.totalDias',
        'saldos.totalHoras',
        'saldos.totalMinutos',
        'saldos.diasSaldo',
        'saldos.horasSaldo',
        'saldos.minutosSaldo',
        'saldos.gestion',
        'saldos.arrayRegistrosGastos',
        'saldos.idUsuario',
        'saldos.idPermiso',
        'permiso.id',
        'usuario.id ',
      ])
      .where('saldos.idPermiso = :idPermiso', { idPermiso: idTipoPermiso })
      .andWhere('saldos.idUsuario = :idUsuario', { idUsuario })
      .andWhere('saldos.gestion in (:...gestiones)', { gestiones })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('saldos.gestion', Order.ASC)
    return await query.getMany()
  }

  async obtenerSaldosPorUsuarioMes(
    idUsuario: string,
    idTipoPermiso: string,
    gestiones: number[],
    mesSolicitud: number,
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    )
      .createQueryBuilder('saldos')
      .innerJoin('saldos.permiso', 'permiso')
      .innerJoin('saldos.usuario', 'usuario')
      .select([
        'saldos.id',
        'saldos.totalDias',
        'saldos.totalHoras',
        'saldos.totalMinutos',
        'saldos.diasSaldo',
        'saldos.horasSaldo',
        'saldos.minutosSaldo',
        'saldos.gestion',
        'saldos.arrayRegistrosGastos',
        'saldos.idUsuario',
        'saldos.idPermiso',
        'permiso.id',
        'usuario.id ',
      ])
      .where('saldos.idPermiso = :idPermiso', { idPermiso: idTipoPermiso })
      .andWhere('saldos.idUsuario = :idUsuario', { idUsuario })
      .andWhere('saldos.gestion in (:...gestiones)', { gestiones })
      .andWhere('saldos.mes = :mesSolicitud', { mesSolicitud })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('saldos.gestion', Order.ASC)

    return await query.getMany()
  }

  async obtenerSaldosPorUsuarioPermiso(
    idUsuario: string,
    idTipoPermiso: string,
    gestiones: number[],
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    )
      .createQueryBuilder('saldos')
      .innerJoin('saldos.permiso', 'permiso')
      .innerJoin('saldos.usuario', 'usuario')
      .leftJoinAndMapOne(
        'saldos.usuarioModificacion',
        Usuario,
        'usuarioModificacion',
        'usuarioModificacion.id = saldos.usuarioModificacion'
      )
      .leftJoinAndMapOne(
        'saldos.usuarioCreacion',
        Usuario,
        'usuarioCreacion',
        'usuarioCreacion.id = saldos.usuarioCreacion'
      )
      .select([
        'saldos.id',
        'saldos.cas',
        'saldos.totalDias',
        'saldos.totalHoras',
        'saldos.totalMinutos',
        'saldos.diasSaldo',
        'saldos.horasSaldo',
        'saldos.minutosSaldo',
        'saldos.gestion',
        'saldos.mes',
        'saldos.arrayRegistrosGastos',
        'saldos.arrayCalculoSistema',
        'saldos.idUsuario',
        'saldos.idPermiso',
        'saldos.fechaCreacion',
        'saldos.fechaModificacion',
        'permiso.id',
        'usuario.id ',
        'usuarioModificacion.id',
        'usuarioModificacion.nombreUsuario',
        'usuarioCreacion.id',
        'usuarioCreacion.nombreUsuario',
      ])
      .where('saldos.idPermiso = :idPermiso', { idPermiso: idTipoPermiso })
      .andWhere('saldos.idUsuario = :idUsuario', { idUsuario })
      .andWhere('saldos.gestion in (:...gestiones)', { gestiones })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .limit(5)
      .orderBy('saldos.gestion', Order.DESC)
    return await query.getMany()
  }

  async obtenerTodosLosSaldosDEUnUsuario(
    idUsuario: string,
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    )
      .createQueryBuilder('saldos')
      .select(['saldos'])
      .where(`saldos.idUsuario = :idUsuario`, {
        idUsuario,
      })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('saldos.id', Order.ASC)
    return await query.getMany()
  }

  async actualizarSaldo(
    idSaldo: string,
    saldo: Partial<Saldos>,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    await repository
      .getRepository(Saldos)
      .createQueryBuilder('saldos')
      .update(Saldos)
      .where('saldos.id = :idSaldo', {
        idSaldo,
      })
      .set({
        ...saldo,
        fechaModificacion: new Date(),
      })
      .execute()
  }

  async obtenerTodosLosSaldosDeVAriosUsuarios(
    idsUsuarios: string[],
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    )
      .createQueryBuilder('saldos')
      .select(['saldos'])
      .where(`saldos.idUsuario in (:...idsUsuarios)`, {
        idsUsuarios,
      })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('saldos.id', Order.ASC)
    return await query.getMany()
  }

  async crear(
    saldoDto: CrearSaldoPermisoDto,
    usuarioAuditoria: string,
    transaccion?: EntityManager
  ) {
    const saldo = new Saldos({
      ...saldoDto,
      fechaModificacion: null,
      estado: Status.ACTIVE,
      usuarioCreacion: usuarioAuditoria,
    })

    return await (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    ).save(saldo)
  }

  async obtenerPorId(id: string) {
    return await this.dataSource
      .getRepository(Saldos)
      .createQueryBuilder('saldo')
      .select([
        'saldo.id',
        'saldo.diasSaldo',
        'saldo.horasSaldo',
        'saldo.minutosSaldo',
        'saldo.totalDias',
        'saldo.totalHoras',
        'saldo.totalMinutos',
        'saldo.arrayRegistrosGastos',
        'saldo.arrayCalculoSistema',
        'saldo.gestion',
      ])
      .where({ id: id })
      .getOne()
  }

  async actualizarSaldoRecursos(
    idSaldo: string,
    saldoDto: Partial<Saldos>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const saldo = new Saldos({
      ...saldoDto,
      usuarioModificacion: usuarioAuditoria,
    })
    const repository = transaction ?? this.dataSource
    await repository
      .getRepository(Saldos)
      .createQueryBuilder('saldos')
      .update(Saldos)
      .where('saldos.id = :idSaldo', {
        idSaldo,
      })
      .set({
        ...saldo,
        fechaModificacion: new Date(),
      })
      .execute()
  }

  async obtenerRegistrosDatosLaborales(idFichaPersonal: string) {
    const query = this.dataSource
      .getRepository(DatoLaboral)
      .createQueryBuilder('datosLaborales')
      .leftJoin('datosLaborales.documentos', 'documento')
      .select([
        'datosLaborales.id',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoFuncionario',
        'datosLaborales.nroPrograma',
        'datosLaborales.nroContrato',
        'datosLaborales.nroItem',
        'datosLaborales.fechaDesvinculacion',
        'datosLaborales.cargo',
        'datosLaborales.estado',
        'documento.nombre',
        'documento.nombrePublico',
      ])
      .where('datosLaborales.idFichaPersonal = :idFichaPersonal', {
        idFichaPersonal,
      })
      .andWhere('datosLaborales.tipoMovimiento = :tipo', {
        tipo: TiposMovimientosItem.INCORPORACION,
      })
      .orderBy('datosLaborales.fechaIngreso', Order.DESC)
    return await query.getOne()
  }

  async obtenerGestionesValidasPorUsuario(
    idUsuario: string,
    idTipoPermiso: string
  ) {
    const query = this.dataSource
      .getRepository(Saldos)
      .createQueryBuilder('saldos')
      .innerJoin('saldos.permiso', 'permiso')
      .innerJoin('saldos.usuario', 'usuario')
      .select(['saldos.gestion'])
      .where('saldos.idPermiso = :idPermiso', { idPermiso: idTipoPermiso })
      .andWhere('saldos.idUsuario = :idUsuario', { idUsuario })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .limit(GESTIONES_ANTERIORES_PERMITIDAS)
      .orderBy('saldos.gestion', Order.DESC)
    return await query.getMany()
  }

  async obtenerSaldosPorUsuariosPermisoGestiones(
    idUsuarios: string[],
    idTipoPermiso: string,
    gestiones: number[],
    transaccion?: EntityManager
  ) {
    const query = (
      transaccion?.getRepository(Saldos) ??
      this.dataSource.getRepository(Saldos)
    )
      .createQueryBuilder('saldos')
      .innerJoin('saldos.permiso', 'permiso')
      .innerJoin('saldos.usuario', 'usuario')
      .select([
        'saldos.id',
        'saldos.diasSaldo',
        'saldos.horasSaldo',
        'saldos.minutosSaldo',
        'saldos.gestion',
        'saldos.idUsuario',
        'permiso.id',
      ])
      .where('saldos.idPermiso = :idPermiso', { idPermiso: idTipoPermiso })
      .andWhere(`saldos.idUsuario in (:...idUsuarios)`, { idUsuarios })
      .andWhere('saldos.gestion in (:...gestiones)', { gestiones })
      .andWhere('saldos.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('saldos.idUsuario', Order.DESC)

    const saldos = await query.getMany()

    // Agrupar por idUsuario
    const saldosAgrupado = Object.values(
      saldos.reduce((acc, saldo) => {
        if (!acc[saldo.idUsuario]) {
          acc[saldo.idUsuario] = {
            idUsuario: saldo.idUsuario,
            saldos: [],
          }
        }
        acc[saldo.idUsuario].saldos.push(saldo)
        return acc
      }, {} as Record<string, { idUsuario: string; saldos: Saldos[] }>)
    )

    return saldosAgrupado
  }
}
