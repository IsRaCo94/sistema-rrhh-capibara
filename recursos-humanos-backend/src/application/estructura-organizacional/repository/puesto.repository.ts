import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { PuestoSincronizadoDto } from '../dto/puesto.dto'
import { AsignacionPuesto, Puesto } from '../entity'
import {
  FiltroPuestoVistaOrganigrama,
  FiltrosPuestoDto,
} from '../dto/filtro-puesto.dto'
import {
  AsignacionPuestoEstado,
  Order,
  Status,
  TiposAdicionalesAsignacionPuesto,
  TiposDocumento,
  TiposMovimientosItem,
  asignacionFiltroReporteEstructuraOrganizcional,
} from '../../../common/constants'
import {
  bodyGenerarReporteEstructuraOrganizacionalDto,
  cuerpoGenerarReporteSaldoVacacionesDto,
} from '../../../application/reportes/dto/filtro-reportes.dto'
import { DatoLaboral } from 'src/application/ficha-personal/entities/dato-laboral.entity'

@Injectable()
export class PuestoRepository {
  constructor(private dataSource: DataSource) {}

  async listar(
    idGestion: string,
    idUnidadOrganizacional: string,
    paginacionQueryDto: FiltrosPuestoDto
  ) {
    const { limite, saltar, nombre, estado, funcionario, idPuesto } =
      paginacionQueryDto
    const query = this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.nivel', 'nivel')
      .leftJoinAndSelect('puesto.asignacionesPuestos', 'asignacionesPuestos')
      .leftJoinAndSelect('asignacionesPuestos.usuario', 'usuario')
      .leftJoinAndSelect(
        'asignacionesPuestos.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado=:estadoUR',
        { estadoUR: Status.ACTIVE }
      )
      .leftJoinAndSelect('usuarioRol.rol', 'rol', 'rol.estado=:estadoRol', {
        estadoRol: Status.ACTIVE,
      })
      .leftJoinAndSelect(
        'asignacionesPuestos.unidadOrganizacional',
        'unidadOrganizacionalComision'
      )
      .leftJoinAndSelect(
        'usuario.fotografia',
        'fotografia',
        'fotografia.estado = :estado AND fotografia.tipo = :tipo',
        {
          estado: Status.ACTIVE,
          tipo: TiposDocumento.FOTOGRAFIA,
        }
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',

        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.estado',
        'nivel.id',
        'nivel.grado',
        'nivel.nombre',

        'asignacionesPuestos.id',
        'asignacionesPuestos.nroItem',
        'asignacionesPuestos.tipoAsignacion',
        'asignacionesPuestos.asignacion',
        'asignacionesPuestos.estado',
        'asignacionesPuestos.fechaInicio',
        'asignacionesPuestos.fechaFin',
        'asignacionesPuestos.idAsignacionOriginal',

        'usuarioRol.id',
        'rol.id',
        'rol.rol',

        'unidadOrganizacionalComision.nombre',
        'unidadOrganizacionalComision.sigla',

        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.telefono',

        'fotografia.id',
        'fotografia.nombre',
        'fotografia.estado',
      ])
      .where('puesto.idUnidadOrganizacional = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('unidadOrganizacional.idGestion = :idGestion', { idGestion })
      .orderBy(`puesto.id`, 'ASC')

    if (limite) {
      query.take(limite).skip(saltar)
    }

    if (nombre) {
      query.andWhere('puesto.nombre iLIKE :nombre', { nombre: `%${nombre}%` })
    }
    if (idPuesto) {
      query.andWhere('puesto.id= :idPuesto', {
        idPuesto: idPuesto,
      })
    }
    if (funcionario) {
      const filtroFormateado = funcionario.toLowerCase()
      query.andWhere(
        'LOWER(persona.nombres) ILIKE :nombre OR LOWER(persona.primerApellido) ILIKE :nombre OR LOWER(persona.segundoApellido) ILIKE :nombre',
        {
          nombre: `%${filtroFormateado}%`,
        }
      )
    }
    if (estado) {
      query.andWhere('puesto.estado = :estado', { estado })
    } else {
      query.andWhere('puesto.estado = :estado', { estado: Status.ACTIVE })
    }
    return query.getManyAndCount()
  }

  async obtenerPuestosActivos(idGestion: string) {
    const query = this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'puesto.id',
        'puesto.uuid',
        'puesto.nombre',
        'puesto.estado',
        'puesto.fechaCreacion',
        'puesto.fechaModificacion',
        'puesto.idUnidadOrganizacional',
        'puesto.idEscalaSalarial',
      ])
      .where('unidadOrganizacional.idGestion = :idGestion', { idGestion })
    return await query.getMany()
  }

  async crear(
    puesto: PuestoSincronizadoDto,
    idsEscalasSalariales: any,
    idsUnidades: any,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repositorio = transaction
      ? transaction.getRepository(Puesto)
      : this.dataSource.getRepository(Puesto)

    const idEscalaSalarial = idsEscalasSalariales[puesto.idEscalaSalarial] ?? puesto.idEscalaSalarial
    
    if (!idEscalaSalarial) {
      console.warn(
        `Puesto ${puesto.nombre} (${puesto.id}) no tiene escala salarial válida. No se creará.`
      )
      return
    }

    const puestosGuardar = new Puesto({
      ...puesto,
      usuarioCreacion: usuarioAuditoria,
      idEscalaSalarial,
      idUnidadOrganizacional:
        idsUnidades[puesto.idUnidadOrganizacional] ??
        puesto.idUnidadOrganizacional,
    })

    await repositorio.insert(puestosGuardar)
  }

  async actualizar(
    idPuesto: string,
    idsEscalasSalariales: any,
    idsUnidades: any,
    nuevoPuesto: PuestoSincronizadoDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Puesto)
      : this.dataSource.getRepository(Puesto)
    
    const idEscalaSalarial = idsEscalasSalariales[nuevoPuesto.idEscalaSalarial] ?? nuevoPuesto.idEscalaSalarial
    
    if (!idEscalaSalarial) {
      console.warn(
        `Puesto ${nuevoPuesto.nombre} (${idPuesto}) no tiene escala salarial válida. No se actualizará.`
      )
      return
    }
    
    const { ...resto } = nuevoPuesto
    await repo.update(idPuesto, {
      ...resto,
      idEscalaSalarial,
      idUnidadOrganizacional:
        idsUnidades[nuevoPuesto.idUnidadOrganizacional] ??
        nuevoPuesto.idUnidadOrganizacional,
      usuarioCreacion: usuarioAuditoria,
    })
  }

  async inactivarEstado(
    idEntidad: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repositorio = transaction
      ? transaction.getRepository(Puesto)
      : this.dataSource.getRepository(Puesto)

    await repositorio.update(idEntidad, {
      usuarioModificacion: usuarioAuditoria,
      estado: Status.INACTIVE,
    })
  }

  async insertarPuestos(
    puestos: PuestoSincronizadoDto[],
    idsUnidades: any,
    idsEscalasSalariales: any,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Puesto)
      : this.dataSource.getRepository(Puesto)

    const puestosGuardar = puestos
      .filter((puesto) => {
        const tieneEscala = idsEscalasSalariales[puesto.idEscalaSalarial]
        if (!tieneEscala) {
          console.warn(
            `Puesto ${puesto.nombre} (${puesto.id}) no tiene escala salarial válida. Será omitido.`
          )
        }
        return tieneEscala
      })
      .map(
        (puesto) =>
          new Puesto({
            ...puesto,
            usuarioCreacion: usuarioAuditoria,
            idUnidadOrganizacional: idsUnidades[puesto.idUnidadOrganizacional],
            idEscalaSalarial: idsEscalasSalariales[puesto.idEscalaSalarial],
          })
      )

    if (puestosGuardar.length > 0) {
      await repo.insert(puestosGuardar)
    }
  }

  async buscarPorIdPuesto(idPuesto: string, transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    const query = repository
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .select(['puesto'])
      .where('puesto.id = :idPuesto', { idPuesto })
    return await query.getOne()
  }

  async listarPorFiltroVistaOrganigrama(
    idGestion: string,
    filtroQueryDto: FiltroPuestoVistaOrganigrama
  ) {
    const {
      limite,
      saltar,
      idFuncionario,
      idsUnidadesOrganizacionalesDependientes,
      idsEscalasSalariales,
      nroItem,
      puesto,
      mostrarAcefalos,
    } = filtroQueryDto

    const query = this.dataSource
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'puesto.asignacionesPuestos',
        'asignacionesPuestos',
        'asignacionesPuestos.estado not in (:...estadoAP)',
        { estadoAP: [AsignacionPuestoEstado.INACTIVE] }
      )
      .leftJoinAndSelect(
        'asignacionesPuestos.unidadOrganizacional',
        'unidadOrganizacionalComision'
      )
      .leftJoinAndSelect('asignacionesPuestos.usuario', 'usuario')
      .leftJoinAndSelect(
        'usuario.fotografia',
        'fotografia',
        'fotografia.estado = :estado AND fotografia.tipo = :tipo',
        {
          estado: Status.ACTIVE,
          tipo: TiposDocumento.FOTOGRAFIA,
        }
      )
      .leftJoinAndSelect(
        'asignacionesPuestos.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado=:estadoUR',
        { estadoUR: Status.ACTIVE }
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',

        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.estado',

        'asignacionesPuestos.id',
        'asignacionesPuestos.nroItem',
        'asignacionesPuestos.tipoAsignacion',
        'asignacionesPuestos.asignacion',
        'asignacionesPuestos.estado',
        'asignacionesPuestos.fechaInicio',
        'asignacionesPuestos.fechaFin',
        'asignacionesPuestos.idAsignacionOriginal',

        'unidadOrganizacionalComision.nombre',
        'unidadOrganizacionalComision.sigla',

        'usuarioRol.id',

        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.telefono',

        'fotografia.id',
        'fotografia.nombre',
        'fotografia.estado',
      ])
      .where('unidadOrganizacional.idGestion = :idGestion', { idGestion })
      .andWhere('puesto.estado = :estado', { estado: Status.ACTIVE })
    if (mostrarAcefalos) {
      const idsPuestosConAsignacion = await this.dataSource
        .getRepository(AsignacionPuesto)
        .createQueryBuilder('asignacionesPuestos')
        .select('asignacionesPuestos.idPuesto')
        .where('asignacionesPuestos.estado = :estadoAP', {
          estadoAP: AsignacionPuestoEstado.ACTIVE,
        })
        .getMany()

      query.andWhere('puesto.id NOT IN (:...idsPuestosConAsignacion)', {
        idsPuestosConAsignacion: idsPuestosConAsignacion.map(
          (asignacion) => asignacion.idPuesto
        ),
      })
    }

    if (idFuncionario) {
      query.andWhere('usuario.id = :idFuncionario', { idFuncionario })
    }

    if (
      idsUnidadesOrganizacionalesDependientes &&
      idsUnidadesOrganizacionalesDependientes.length > 0
    ) {
      query.andWhere(
        'unidadOrganizacional.id in (:...idsUnidadesOrganizacionales)',
        {
          idsUnidadesOrganizacionales: idsUnidadesOrganizacionalesDependientes,
        }
      )
    }

    if (idsEscalasSalariales) {
      query.andWhere('escalaSalarial.id IN (:...idsEscalasSalariales)', {
        idsEscalasSalariales,
      })
    }

    if (nroItem) {
      const nroItemFormateado = parseInt(nroItem)
      query.andWhere('asignacionesPuestos.nroItem = :nroItemFormateado', {
        nroItemFormateado,
      })
    }

    if (puesto) {
      query.andWhere('puesto.nombre iLIKE :puesto', { puesto: `%${puesto}%` })
    }
    query.orderBy(`puesto.id`, 'ASC').take(limite).skip(saltar)

    return await query.getManyAndCount()
  }

  async listarReporteEstructuraOganizacional(
    datosFiltro: bodyGenerarReporteEstructuraOrganizacionalDto,
    transaccion?: EntityManager
  ) {
    const {
      tipoAsignacion,
      cargosIds,
      gestionId,
      unidadesOrganizacionalesIds,
    } = datosFiltro
    const repository = transaccion ? transaccion : this.dataSource
    const query = repository
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'puesto.asignacionesPuestos',
        'asignacionesPuestos',
        'asignacionesPuestos.estado = :estadoAPP',
        { estadoAPP: AsignacionPuestoEstado.ACTIVE }
      )
      .leftJoin(
        'asignacionesPuestos.usuario',
        'usuario',
        'usuario.estado=:estadoU',
        { estadoU: Status.ACTIVE }
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',

        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.estado',

        'asignacionesPuestos.id',
        'asignacionesPuestos.nroItem',
        'asignacionesPuestos.tipoAsignacion',
        'asignacionesPuestos.asignacion',
        'asignacionesPuestos.estado',
        'asignacionesPuestos.fechaInicio',
        'asignacionesPuestos.fechaFin',
        'asignacionesPuestos.idUsuario',

        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.telefono',
      ])
      .where('unidadOrganizacional.idGestion = :gestionId', { gestionId })
      .andWhere('puesto.estado = :estado', { estado: Status.ACTIVE })
    if (
      [
        asignacionFiltroReporteEstructuraOrganizcional.ACEFALO,
        asignacionFiltroReporteEstructuraOrganizcional.ASIGNADO,
      ].includes(
        tipoAsignacion as asignacionFiltroReporteEstructuraOrganizcional
      )
    ) {
      const idsPuestosConAsignacion = await this.dataSource
        .getRepository(Puesto)
        .createQueryBuilder('puesto')
        .innerJoin(
          'puesto.asignacionesPuestos',
          'asignacionesPuestos',
          `asignacionesPuestos.estado =:estadoAsignacionPuesto`,
          { estadoAsignacionPuesto: Status.ACTIVE }
        )
        .innerJoin('asignacionesPuestos.usuario', 'usuario')
        .select('puesto.id')
        .where('puesto.estado = :estadoPuesto', {
          estadoPuesto: AsignacionPuestoEstado.ACTIVE,
        })
        .getMany()
      query.andWhere(
        `puesto.id ${
          tipoAsignacion ===
          asignacionFiltroReporteEstructuraOrganizcional.ACEFALO
            ? 'NOT'
            : ''
        } IN (:...idsPuestosConAsignacion)`,
        {
          idsPuestosConAsignacion: idsPuestosConAsignacion.map(
            (puesto) => puesto.id
          ),
        }
      )
    }

    if (cargosIds.length > 0) {
      query.andWhere('escalaSalarial.id in (:...idsCargos)', {
        idsCargos: cargosIds,
      })
    }
    if (unidadesOrganizacionalesIds.length > 0) {
      query.andWhere('unidadOrganizacional.id in (:...idsUnidades)', {
        idsUnidades: unidadesOrganizacionalesIds,
      })
    }
    
    const puestos = await query.getMany()
    
    // Manejar puestos sin escala salarial asignada
    return puestos.map(puesto => {
      if (!puesto.escalaSalarial) {
        puesto.escalaSalarial = {
          id: null,
          nivelSalarial: 'N/A',
          cargo: 'SIN CARGO ASIGNADO',
          haberMensual: 0,
          frecuencia: 'N/A',
          estado: Status.ACTIVE,
        } as any
      }
      return puesto
    })
  }

  async obtenerPuestoDeRecursosHumanos(
    idUsuario: number,
    transaccion?: EntityManager
  ) {
    const repository = transaccion ? transaccion : this.dataSource
    const query = repository
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect(
        'puesto.unidadOrganizacional',
        'unidadOrganizacional',
        'unidadOrganizacional.esUnidadRecursosHumanos = :esUnidadRecursosHumanos',
        { esUnidadRecursosHumanos: true }
      )
      .leftJoinAndSelect('unidadOrganizacional.gestion', 'gestion')
      .leftJoinAndSelect(
        'puesto.asignacionesPuestos',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estado',
        { estado: AsignacionPuestoEstado.ACTIVE }
      )
      .select([
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.esUnidadRecursosHumanos',
        'unidadOrganizacional.estado',
        'asignacionPuesto.id',
        'gestion.id',
        'gestion.estado',
      ])
      .where('asignacionPuesto.idUsuario = :idUsuario', {
        idUsuario: idUsuario,
      })
      .andWhere('gestion.estado = :estado', { estado: Status.ACTIVE })
    return await query.getMany()
  }

  async listaReporteSaldoVacaciones(
    datosFiltro: cuerpoGenerarReporteSaldoVacacionesDto,
    transaccion?: EntityManager
  ) {
    const { cargosIds, gestionId, unidadesOrganizacionalesIds, gestionesIds } =
      datosFiltro

    const repository = transaccion ? transaccion : this.dataSource
    const query = repository
      .getRepository(Puesto)
      .createQueryBuilder('puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.padre', 'unidadPadre')
      .leftJoinAndSelect('unidadOrganizacional.dependencias', 'unidadHijas')
      .leftJoinAndSelect(
        'puesto.asignacionesPuestos',
        'asignacionesPuestos',
        'asignacionesPuestos.estado = :estadoAPP',
        { estadoAPP: AsignacionPuestoEstado.ACTIVE }
      )
      .leftJoin(
        'asignacionesPuestos.usuario',
        'usuario',
        'usuario.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .innerJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.saldos',
        'saldos',
        'saldos.idPermiso = :idPermiso AND saldos.gestion IN (:...gestionesIds)',
        { idPermiso: 8, gestionesIds } // TODO: Mejorar obtención de id del permiso
      )
      .leftJoinAndSelect('persona.fichaPersonal', 'fichaPersonal')
      .leftJoinAndMapMany(
        'fichaPersonal.datosLaborales',
        DatoLaboral,
        'datosLaborales',
        'datosLaborales.idFichaPersonal = usuario.id AND datosLaborales.tipoMovimiento = :tipo AND datosLaborales.estado = :estadoDatoLaboral',
        {
          tipo: TiposMovimientosItem.INCORPORACION,
          estadoDatoLaboral: Status.ACTIVE,
        }
      )
      .select([
        'puesto.id',
        'puesto.nombre',
        'puesto.estado',

        'escalaSalarial.id',
        'escalaSalarial.nivelSalarial',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'escalaSalarial.frecuencia',
        'escalaSalarial.estado',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.estado',

        'unidadPadre.id',
        'unidadPadre.nombre',
        'unidadPadre.sigla',

        'unidadHijas.id',
        'unidadHijas.nombre',
        'unidadHijas.sigla',

        'asignacionesPuestos.id',
        'asignacionesPuestos.nroItem',
        'asignacionesPuestos.tipoAsignacion',
        'asignacionesPuestos.asignacion',
        'asignacionesPuestos.estado',
        'asignacionesPuestos.fechaInicio',
        'asignacionesPuestos.fechaFin',
        'asignacionesPuestos.idUsuario',

        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.telefono',

        'saldos.gestion',
        'saldos.diasSaldo',
        'saldos.horasSaldo',
        'saldos.minutosSaldo',

        'fichaPersonal',
        'datosLaborales.fechaIngreso',
        'datosLaborales.tipoMovimiento',
      ])
      .where('unidadOrganizacional.idGestion = :gestionId', { gestionId })
      .andWhere('puesto.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('asignacionesPuestos.asignacion = :asignacion', {
        asignacion: TiposAdicionalesAsignacionPuesto.TITULAR,
      })
      .addSelect(
        "CONCAT_WS(' ', persona.primerApellido, persona.segundoApellido)",
        'nombreOrden'
      )
      .orderBy(
        "CONCAT_WS(' ', persona.primerApellido, persona.segundoApellido)",
        Order.ASC
      )
      .addOrderBy('datosLaborales.fechaIngreso', Order.DESC)

    if (cargosIds.length > 0) {
      query.andWhere('escalaSalarial.id IN (:...idsCargos)', {
        idsCargos: cargosIds,
      })
    }

    if (unidadesOrganizacionalesIds.length > 0) {
      query.andWhere(
        'unidadOrganizacional.id IN (:...idsUnidadesOrganizacionales)',
        {
          idsUnidadesOrganizacionales: unidadesOrganizacionalesIds,
        }
      )
    }

    return await query.getMany()
  }

  async obtenerIdPuestoPorNombre(
    nombrePuesto: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Puesto)
      : this.dataSource.getRepository(Puesto)

    return await repo
      .createQueryBuilder('puesto')
      .select('puesto.id', 'id')
      .where('puesto.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('UPPER(puesto.nombre) LIKE :nombre', {
        nombre: `%${nombrePuesto.toUpperCase()}%`,
      })
      .limit(1)
      .getRawOne()
  }
}
