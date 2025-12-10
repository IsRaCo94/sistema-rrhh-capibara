import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager } from 'typeorm'
import { UnidadOrganizacional } from '../entity'
import { UnidadOrganizacionalSincronizadaDto } from '../dto/unidad-organizacional.dto'
import { FiltrosUnidadesOrganizacionalesDto } from '../dto/filtro-listar-unidades-organizacionales.dto'
import {
  IdentificacionAsignacionHorario,
  NivelesOperativos,
  Order,
  Status,
  TiposAsignacionPuesto,
} from '../../../common/constants'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'
import { GestionEstado } from '../entity'
import { AsignacionHorario } from '../../../application/control-asistencia/entity/asignacion-horario.entity'

@Injectable()
export class UnidadOrganizacionalRepository {
  constructor(private dataSource: DataSource) {
    // Comentado temporalmente para permitir que las entidades se carguen primero
    // TODO: Mover esta lógica a un método de inicialización
    /*
    dataSource.getMetadata(UnidadOrganizacional).columns.map((x) => {
      if (x.databaseName === 'padreId') {
        x.isVirtual = false
      }
      if (x.databaseName === 'mpath') {
        x.isVirtual = false
      }
      return x
    })
    */
  }

  private fixMetadata() {
    try {
      this.dataSource.getMetadata(UnidadOrganizacional).columns.map((x) => {
        if (x.databaseName === 'padreId') {
          x.isVirtual = false
        }
        if (x.databaseName === 'mpath') {
          x.isVirtual = false
        }
        return x
      })
    } catch (error) {
      // Ignorar si los metadatos aún no están disponibles
    }
  }

  async listarEspecifico(paginacionQueryDto: PaginacionQueryDto) {
    const { filtro } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.puestos', 'puestos')
      .leftJoinAndSelect('puestos.asignacionesPuestos', 'asignacionesPuestos')
      .leftJoinAndSelect('asignacionesPuestos.usuario', 'usuario')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
      ])
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('asignacionesHorarios.idUsuarios')
          .from(AsignacionHorario, 'asignacionesHorarios')
          .where('asignacionesHorarios.estado = :estado')
          .getQuery()
        return 'usuario.id NOT IN ' + subQuery
      })
      .setParameter('estado', Status.ACTIVE)

    if (filtro) {
      query.andWhere(
        '(unidadOrganizacional.codigo like :filtro or unidadOrganizacional.nombre ilike :filtro or unidadOrganizacional.descripcion ilike :filtro or unidadOrganizacional.grupo ilike :filtro)',
        { filtro: `%${filtro}%` }
      )
    }

    const [unidadOrganizacionales] = await query.getManyAndCount()

    const unidadOrganizacionalesConIdModificado = unidadOrganizacionales.map(
      (unidadOrganizacional) => {
        const idModificado =
          `${unidadOrganizacional.id}` +
          IdentificacionAsignacionHorario.ORGANZACION
        return {
          id: idModificado,
          nombres: unidadOrganizacional.sigla,
          unidad: 'UNIDADES/ÁREAS',
        }
      }
    )

    return {
      unidadOrganizacionales: unidadOrganizacionalesConIdModificado,
      total: unidadOrganizacionalesConIdModificado.length,
    }
  }

  async listarUnidadesConUsuariosSinAsignacionDeHorario() {
    const query = this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.puestos', 'puestos')
      .leftJoinAndSelect('puestos.asignacionesPuestos', 'asignacionesPuestos')
      .leftJoinAndSelect('asignacionesPuestos.usuario', 'usuario')
      .leftJoinAndSelect(
        'unidadOrganizacional.puestosEventuales',
        'puestosEventuales'
      )
      .leftJoinAndSelect(
        'puestosEventuales.asignacionPuestoEventual',
        'asignacionPuestoEventual'
      )
      .leftJoinAndSelect('asignacionPuestoEventual.usuario', 'usuarioEventual')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
      ])
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('asignacionesHorarios.idUsuarios')
          .from(AsignacionHorario, 'asignacionesHorarios')
          .where('asignacionesHorarios.estado = :estado')
          .getQuery()
        return 'usuario.id NOT IN ' + subQuery
      })
      .orWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('asignacionesHorarios.idUsuarios')
          .from(AsignacionHorario, 'asignacionesHorarios')
          .where('asignacionesHorarios.estado = :estado')
          .getQuery()
        return 'usuarioEventual.id NOT IN ' + subQuery
      })
    query.setParameter('estado', Status.ACTIVE)
    return await query.getMany()
  }

  async obtenerUnidadOrganizacionalPorId(id: string) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select(['unidadOrganizacional.id', 'unidadOrganizacional.uuid'])
      .where('id = :id', { id })
      .getOne()
  }

  async listarPorIds(ids: string[]) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
      ])
      .where('unidadOrganizacional.id IN (:...ids)', { ids })
      .getMany()
  }

  async listarUnidadesOrganizacionalesPorGestion(
    idGestion: string,
    paginacionQueryDto: FiltrosUnidadesOrganizacionalesDto,
    transaction?: EntityManager
  ) {
    const { limite, saltar, estado, filtro, idRegional } = paginacionQueryDto

    const query = (
      transaction?.getTreeRepository(UnidadOrganizacional) ??
      this.dataSource.getTreeRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.padre', 'padre')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .leftJoinAndSelect('unidad_organizacional.gestion', 'gestion')
      .leftJoinAndSelect('unidad_organizacional.nivel', 'nivel')
      .leftJoinAndSelect(
        'unidad_organizacional.puestos',
        'puestos',
        'puestos.estado = :estadoP',
        { estadoP: Status.ACTIVE }
      )
      .leftJoinAndSelect('puestos.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect(
        'puestos.asignacionesPuestos',
        'asignacionesPuestos'
        // 'asignacionesPuestos.estado not in (:...estadoAs)',
        // { estadoAs: [Status.INACTIVE] }
      )
      .leftJoinAndSelect('asignacionesPuestos.usuario', 'usuario')
      .leftJoinAndSelect(
        'asignacionesPuestos.unidadOrganizacional',
        'unidadOrganizacionalComision'
      )
      .leftJoinAndSelect(
        'usuario.fotografia',
        'fotografia',
        'fotografia.estado = :estadof',
        { estadof: Status.ACTIVE }
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.sigla',
        'unidad_organizacional.idOrganismoPadre',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.estado',
        'unidad_organizacional.esUnidadRecursosHumanos',
        'nivel.id',
        'nivel.nombre',
        'nivel.grado',
        'regional.id',
        'regional.nombre',
        'regional.color',
        'gestion.id',
        'gestion.periodo',
        'gestion.tipo',
        'puestos.id',
        'puestos.nombre',
        'escalaSalarial.id',
        'escalaSalarial.cargo',
        'escalaSalarial.haberMensual',
        'asignacionesPuestos.id',
        'asignacionesPuestos.nroItem',
        'asignacionesPuestos.tipoAsignacion',
        'asignacionesPuestos.estado',
        'unidadOrganizacionalComision.nombre',
        'unidadOrganizacionalComision.sigla',
        'usuario.id',
        'usuario.correoElectronicoInstitucional',
        'usuario.nombreUsuario',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'persona.telefono',
        'fotografia.id',
        'fotografia.nombre',
        'fotografia.tipo',
        'fotografia.estado',
      ])
      .where('unidad_organizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
      .orderBy('unidad_organizacional.id', 'ASC')
    if (limite || saltar) {
      query.take(limite).skip(saltar)
    }

    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('unidad_organizacional.nombre ilike :nombre', {
            nombre: `%${filtro}%`,
          })
          qb.orWhere('unidad_organizacional.sigla ilike :nombre', {
            nombre: `%${filtro}%`,
          })
        })
      )
    }

    if (estado) {
      query.andWhere('unidad_organizacional.estado = :estado', {
        estado: estado,
      })
    }

    if (idRegional) {
      query.andWhere('unidad_organizacional.idRegional = :idRegional', {
        idRegional: idRegional,
      })
    }

    return await query.getManyAndCount()
  }

  async listarOrganigramaConPuestos(
    unidadOrganizacional: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    const query = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)
    const config = await query.findDescendantsTree(unidadOrganizacional, {
      relations: [
        'regional',
        'padre',
        'puestos',
        'puestos.escalaSalarial',
        'puestos.unidadOrganizacional',
        'puestos.asignacionesPuestos',
        'puestos.asignacionesPuestos.unidadOrganizacional',
        'puestos.asignacionesPuestos.usuario',
        'puestos.asignacionesPuestos.usuario.fotografia',
        'puestos.asignacionesPuestos.usuario.persona',
        'nivel',
      ],
    })
    return config
  }

  async buscarNodoPadrePorIdGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(UnidadOrganizacional) ??
      this.dataSource.getRepository(UnidadOrganizacional)
    )
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .leftJoinAndSelect('unidad_organizacional.nivel', 'nivel')
      .leftJoinAndSelect('unidad_organizacional.puestos', 'puestos')
      .leftJoinAndSelect('puestos.asignacionesPuestos', 'asignacion')
      .leftJoinAndSelect('puestos.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('asignacion.usuario', 'usuario')
      // .leftJoinAndSelect('usuario.fotografia', 'usuario.fotografia') // TODO: Analizar motivo de consulta erronea
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where('unidad_organizacional.idOrganismoPadre is null')
      .andWhere('unidad_organizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })
      .getOne()
  }

  async listarSoloUnidadesOrganizacionalesPorIdGestion(
    idGestion: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getRepository(UnidadOrganizacional)

    return await repo
      .createQueryBuilder('unidad_organizacional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.sigla',
      ])
      .where('unidad_organizacional.idGestion = :idGestion', {
        idGestion,
      })
      .andWhere('unidad_organizacional.padreId IS NOT NULL')
      .andWhere('unidad_organizacional.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .orderBy('unidad_organizacional.nombre', Order.ASC)
      .getManyAndCount()
  }

  async buscarPorIdGestion(idGestion: string, transaction?: EntityManager) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)

    return await repo
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.gestion', 'gestion')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.sigla',
        'unidad_organizacional.idOrganismoPadre',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.estado',
        'gestion.id',
        'gestion.periodo',
        'gestion.tipo',
      ])
      .where('unidad_organizacional.idGestion = :idGestion', {
        idGestion,
      })
      .getOne()
  }

  async buscarUnidadOrganizacionalPorId(
    id: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)

    return repo
      .createQueryBuilder('unidad_organizacional')
      .leftJoinAndSelect('unidad_organizacional.regional', 'regional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.mpath',
        'unidad_organizacional.sigla',
        'unidad_organizacional.estado',
        'unidad_organizacional.idGestion',
        'unidad_organizacional.idOrganismoPadre',
        'regional.id',
        'regional.nombre',
        'regional.estado',
      ])
      .where({ id: id })
      .getOne()
  }

  async buscarUnidadesOrganizacionalesPorIds(
    ids: string[],
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)

    return repo
      .createQueryBuilder('unidad_organizacional')
      .select([
        'unidad_organizacional.id',
        'unidad_organizacional.nombre',
        'unidad_organizacional.sigla',
      ])
      .andWhere('unidad_organizacional.id in (:...ids)', { ids })
      .getMany()
  }

  async buscarUnidadesYAreasPorIds(
    ids: string[],
    transaction?: EntityManager
  ): Promise<{ unidadesIds: string[]; areasIds: string[] }> {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)

    const query = await repo
      .createQueryBuilder('unidad')
      .leftJoinAndSelect('unidad.padre', 'unidadPadre')
      .leftJoinAndSelect('unidad.dependencias', 'unidadHijas')
      .select([
        'unidad.id',
        'unidad.nombre',
        'unidad.sigla',
        'unidadPadre.id',
        'unidadPadre.nombre',
        'unidadPadre.sigla',
        'unidadHijas.id',
        'unidadHijas.nombre',
        'unidadHijas.sigla',
      ])

    if (ids && !ids.includes('-1')) {
      query.where('unidad.id IN (:...ids)', { ids })
    }
    const unidades = await query.getMany()
    const unidadesIds: string[] = []
    const areasIds: string[] = []
    for (const unidad of unidades) {
      const nombre = unidad.nombre?.toUpperCase() ?? ''

      if (nombre.includes('UNI') || nombre.includes('DIR')) {
        unidadesIds.push(unidad.id)
      } else {
        areasIds.push(unidad.id)
      }

      if (unidad.dependencias?.length) {
        areasIds.push(...unidad.dependencias.map((dep) => dep.id))
      } else if (unidad.padre?.id) {
        unidadesIds.push(unidad.padre.id)
      }
    }
    return { unidadesIds, areasIds }
  }

  async obtenerUnidadOrganizacionalDeRecursosHumanos(
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)

    return repo
      .createQueryBuilder('unidadOrganizacional')
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estado',
        { estado: GestionEstado.ACTIVO }
      )
      .leftJoinAndSelect('unidadOrganizacional.regional', 'regional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.mpath',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.estado',
        'unidadOrganizacional.idGestion',
        'unidadOrganizacional.idOrganismoPadre',
        'regional.id',
        'regional.nombre',
        'regional.estado',
      ])
      .where(
        'unidadOrganizacional.esUnidadRecursosHumanos = :esUnidadRecursosHumanos',
        { esUnidadRecursosHumanos: true }
      )
      .andWhere('unidadOrganizacional.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .getOne()
  }

  async buscarUnidadOrganizacionalPorNombreOSigla(
    nombre: string,
    sigla: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)

    return repo
      .createQueryBuilder('unidadOrganizacional')
      .innerJoinAndSelect(
        'unidadOrganizacional.gestion',
        'gestion',
        'gestion.estado = :estado',
        { estado: GestionEstado.ACTIVO }
      )
      .leftJoinAndSelect('unidadOrganizacional.regional', 'regional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.mpath',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.estado',
        'unidadOrganizacional.idGestion',
        'unidadOrganizacional.idOrganismoPadre',
        'regional.id',
        'regional.nombre',
        'regional.estado',
      ])
      .where(
        '(unidadOrganizacional.nombre ilike :nombre or unidadOrganizacional.sigla = :sigla)',
        { nombre, sigla }
      )
      .andWhere('unidadOrganizacional.estado=:estado', {
        estado: Status.ACTIVE,
      })
      .getOne()
  }

  async listarPadresTree(
    unidad_organizacional: UnidadOrganizacional,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)
    return await repo.findAncestorsTree(unidad_organizacional)
  }

  runTransaction<E>(op: (entityManager: EntityManager) => Promise<E>) {
    return this.dataSource.transaction<E>(op)
  }

  async listar(paginacionQueryDto: PaginacionQueryDto) {
    const { limite, saltar, filtro, orden } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.padre', 'padre')
      .leftJoinAndSelect('unidadOrganizacional.gestion', 'gestion')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'gestion',
        'padre',
      ])
      .where('unidadOrganizacional.idOrganismoPadre IS NOT NULL')
      .andWhere('gestion.estado = :estado', { estado: GestionEstado.ACTIVO })
      .orderBy('unidadOrganizacional.nombre', 'ASC')
    if (limite && saltar && orden) {
      query.orderBy('unidadOrganizacional.id', orden)
      query.take(limite).skip(saltar)
    }

    if (filtro) {
      query.andWhere(
        "(unidadOrganizacional.nombre ilike :filtro or unidadOrganizacional.sigla ilike :filtro or (unidadOrganizacional.nivel)::text ilike :filtro or COALESCE(dependencia.nombre, '') ilike :filtro or (unidadOrganizacional.dependencia)::text ilike :filtro)",
        { filtro: `%${filtro}%` }
      )
    }

    const unidadesOrganizacionales = await query.getMany()
    const total = await query.getCount()
    return [unidadesOrganizacionales, total]
  }

  async obtenerUnidadOrganizacionalConPuestos(id: string) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.puestos', 'puestos')
      .leftJoinAndSelect(
        'puestos.asignacionesPuestos',
        'asignacionesPuestos',
        'asignacionesPuestos.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionesPuestos.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'unidadOrganizacional.puestosEventuales',
        'puestosEventuales',
        'puestosEventuales.tipoPuesto = :tipoPuesto',
        { tipoPuesto: TiposAsignacionPuesto.CONSULTORIA }
      )
      .leftJoinAndSelect(
        'puestosEventuales.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuestoEventual.usuario', 'usuarioEventual')
      .leftJoinAndSelect('usuarioEventual.persona', 'personaEventual')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'puestos.id',
        'puestos.nombre',
        'asignacionesPuestos.id',
        'asignacionesPuestos.nroItem',
        'asignacionesPuestos.tipoAsignacion',
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'puestosEventuales.id',
        'puestosEventuales.nombre',
        'puestosEventuales.tipoPuesto',
        'asignacionPuestoEventual.id',
        'usuarioEventual.id',
        'personaEventual.id',
        'personaEventual.nombres',
        'personaEventual.primerApellido',
        'personaEventual.segundoApellido',
        'personaEventual.nroDocumento',
      ])
      .where('unidadOrganizacional.id = :id', { id })
      .getOne()
  }

  async obtenerDependencias(idUnidadOrganizacional: string) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select([
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.id',
      ])
      .where('unidadOrganizacional.estado=:estado', {
        estado: Status.ACTIVE,
      })
      .andWhere(
        'unidadOrganizacional.idOrganismoPadre = :idUnidadOrganizacional',
        {
          idUnidadOrganizacional,
        }
      )
      .getMany()
  }

  async obtenerOrganismoPadre(idUnidadOrganizacional: string) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.padre', 'organismoPadre')
      .leftJoinAndSelect('organismoPadre.nivel', 'nivel')
      .select(['unidadOrganizacional', 'organismoPadre', 'nivel'])
      .where('unidadOrganizacional.estado=:estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('unidadOrganizacional.id = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .andWhere('nivel.grado=:grado', { grado: NivelesOperativos.EJECUTIVO })
      .getOne()
  }

  async obtenerUnidadPadre(idUnidadOrganizacional: string) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .leftJoinAndSelect('unidadOrganizacional.padre', 'organismoPadre')
      .leftJoinAndSelect('organismoPadre.nivel', 'nivel')
      .select(['unidadOrganizacional', 'organismoPadre', 'nivel'])
      .where('unidadOrganizacional.estado=:estado', {
        estado: Status.ACTIVE,
      })
      .andWhere('unidadOrganizacional.id = :idUnidadOrganizacional', {
        idUnidadOrganizacional,
      })
      .getOne()
  }

  async obtenerUnidadesConDependencias() {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select(['unidadOrganizacional.idOrganismoPadre'])
      .where('unidadOrganizacional.estado=:estado', {
        estado: Status.ACTIVE,
      })
      .getMany()
  }

  async listarUnidadesActiva() {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
      ])
      .where('unidadOrganizacional.estado=:estado', {
        estado: Status.ACTIVE,
      })
      .getManyAndCount()
  }

  async obtenerUnidadesSinDependencias(
    idsUnidadesConDependencias: (string | undefined | null)[],
    idNivel: string
  ) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select(['unidadOrganizacional.id'])
      .where('unidadOrganizacional.estado = :estado', {
        estado: Status.ACTIVE,
      })
      .andWhere(
        'unidadOrganizacional.id not in (:...idsUnidadesConDependencias)',
        { idsUnidadesConDependencias }
      )
      .andWhere('unidadOrganizacional.idNivel = :idNivel', {
        idNivel: idNivel,
      })
      .getMany()
  }

  async obtenerUnidadesOrganizacionalesPorGestion(idGestion: string) {
    const query = this.dataSource
      .getTreeRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.uuid',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.mpath',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idGestion',
        'unidadOrganizacional.idNivel',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.idRegional',
        'unidadOrganizacional.estado',
        'unidadOrganizacional.fechaCreacion',
        'unidadOrganizacional.fechaModificacion',
        'unidadOrganizacional.esUnidadRecursosHumanos',
      ])
      .where('unidadOrganizacional.idGestion = :idGestion', {
        idGestion: idGestion,
      })

    return await query.getMany()
  }

  async actualizar(
    idUnidad: string,
    nuevaUnidadOrganizacional: UnidadOrganizacionalSincronizadaDto,
    idsRegionales: any,
    idsNiveles: any,
    idsUnidades: any,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getTreeRepository(UnidadOrganizacional)
      : this.dataSource.getTreeRepository(UnidadOrganizacional)
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, ...resto } = nuevaUnidadOrganizacional
    await repo.update(idUnidad, {
      ...resto,
      idNivel:
        idsNiveles[nuevaUnidadOrganizacional.idNivel] ??
        nuevaUnidadOrganizacional.idNivel,
      idRegional:
        idsRegionales[nuevaUnidadOrganizacional.idRegional] ??
        nuevaUnidadOrganizacional.idRegional,
      padreId:
        nuevaUnidadOrganizacional.idOrganismoPadre === null
          ? null
          : idsUnidades[nuevaUnidadOrganizacional.idOrganismoPadre],
      idOrganismoPadre:
        nuevaUnidadOrganizacional.idOrganismoPadre === null
          ? null
          : idsUnidades[nuevaUnidadOrganizacional.idOrganismoPadre],
      usuarioCreacion: usuarioAuditoria,
    })
  }

  async inactivarEstado(
    idEntidad: string,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(UnidadOrganizacional)
      : this.dataSource.getRepository(UnidadOrganizacional)

    await repo.update(idEntidad, {
      usuarioModificacion: usuarioAuditoria,
      estado: Status.INACTIVE,
    })
  }

  async insertarUnidadesOrganizacionales(
    unidadOrganizacional: UnidadOrganizacionalSincronizadaDto[],
    idsNiveles: any,
    idsRegionales: any,
    idGestion: string,
    padre: UnidadOrganizacionalSincronizadaDto | undefined,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(UnidadOrganizacional)
      : this.dataSource.getRepository(UnidadOrganizacional)

    const idsDiccionario = {}
    if (!padre) return idsDiccionario
    //crear el padre del arbol
    const nueva = new UnidadOrganizacional({
      ...padre,
      usuarioCreacion: usuarioAuditoria,
      idGestion,
      idNivel: idsNiveles[padre.idNivel],
      idRegional: idsRegionales[padre.idRegional],
    })
    const result = await repo.insert(nueva)

    idsDiccionario[padre.id] = result.identifiers[0].id

    for (const unidad of unidadOrganizacional) {
      const nuevaUnidad = new UnidadOrganizacional({
        ...unidad,
        usuarioCreacion: usuarioAuditoria,
        idGestion,
        padreId: unidad.idOrganismoPadre
          ? idsDiccionario[unidad.idOrganismoPadre]
          : null,
        idNivel: idsNiveles[unidad.idNivel],
        idRegional: idsRegionales[unidad.idRegional],
        idOrganismoPadre: unidad.idOrganismoPadre
          ? idsDiccionario[unidad.idOrganismoPadre]
          : null,
      })
      const res = await repo.insert(nuevaUnidad)
      idsDiccionario[unidad.id] = res.identifiers[0].id
    }
    return idsDiccionario
  }

  async crear(
    unidadorganizacional: UnidadOrganizacionalSincronizadaDto,
    idsRegionales: any,
    idsNiveles: any,
    idsUnidades: any,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const unidad = new UnidadOrganizacional({
      ...unidadorganizacional,
      usuarioCreacion: usuarioAuditoria,
      padreId:
        unidadorganizacional.idOrganismoPadre === null
          ? null
          : idsUnidades[unidadorganizacional.idOrganismoPadre],
      idNivel:
        idsNiveles[unidadorganizacional.idNivel] ??
        unidadorganizacional.idNivel,
      idRegional:
        idsRegionales[unidadorganizacional.idRegional] ??
        unidadorganizacional.idRegional,
      idOrganismoPadre: unidadorganizacional.idOrganismoPadre
        ? idsUnidades[unidadorganizacional.idOrganismoPadre]
        : null,
    })
    const nuevoUnidad = await (
      transaction?.getTreeRepository(UnidadOrganizacional) ??
      this.dataSource.getTreeRepository(UnidadOrganizacional)
    ).insert(unidad)
    return nuevoUnidad.identifiers[0].id
  }

  async obtenerDependenciasPorIdUnidadOrganizacional(id: string) {
    const unidadPadre = await this.obtenerUnidadOrganizacionalPorId(id)
    if (!unidadPadre) return null
    return await this.dataSource
      .getTreeRepository(UnidadOrganizacional)
      .findDescendantsTree(unidadPadre)
  }

  async listarUnidadesAreas(id: string) {
    return await this.dataSource
      .getRepository(UnidadOrganizacional)
      .createQueryBuilder('unidadOrganizacional')
      .select([
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacional.idOrganismoPadre',
        'unidadOrganizacional.padreId',
        'unidadOrganizacional.idNivel',
      ])
      .where('unidadOrganizacional.idGestion= :id', { id })
      .orderBy('unidadOrganizacional.id', 'ASC')
      .getMany()
  }
}
