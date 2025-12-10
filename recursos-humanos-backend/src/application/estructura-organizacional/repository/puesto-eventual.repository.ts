import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { FiltroPuestoEventual } from '../dto/flitro-puesto-eventual.dto'
import { PuestoEventual, PuestoEventualEstado } from '../entity'
import { CrearPuestoEventualDto } from '../dto/puesto-eventual.dto'

@Injectable()
export class PuestoEventualRepository {
  constructor(private dataSource: DataSource) {}

  async listarPorIdGestion(
    idGestion: string,
    paginacionQueryDto: FiltroPuestoEventual
  ) {
    const {
      limite,
      saltar,
      personal,
      puesto,
      tipo,
      haberMensual,
      unidadOrganizacional,
    } = paginacionQueryDto

    const query = this.dataSource
      .getRepository(PuestoEventual)
      .createQueryBuilder('puestoEventual')
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacional'
      )
      .leftJoinAndSelect('puestoEventual.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect(
        'puestoEventual.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: PuestoEventualEstado.ACTIVO }
      )
      .leftJoinAndSelect('asignacionPuestoEventual.usuario', 'usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .select([
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',

        'escalaSalarial.id',
        'escalaSalarial.haberMensual',

        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.idUsuario',
        'asignacionPuestoEventual.idPuestoEventual',
        'asignacionPuestoEventual.estado',

        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',

        'fotografia.nombre',
      ])
      .where('unidadOrganizacional.idGestion = :idGestion', {
        idGestion,
      })
      .orderBy('persona.nombres', 'ASC')
      .skip(saltar)
      .take(limite)

    if (personal) {
      query
        .andWhere('persona.nombres ILIKE :personal', {
          personal: `%${personal}%`,
        })
        .orWhere('persona.primerApellido ILIKE :personal', {
          personal: `%${personal}%`,
        })
        .orWhere('persona.segundoApellido ILIKE :personal', {
          personal: `%${personal}%`,
        })
    }

    if (puesto) {
      query.andWhere('puestoEventual.nombre ILIKE :puesto', {
        puesto: `%${puesto}%`,
      })
    }

    if (tipo) {
      query.andWhere('puestoEventual.tipoPuesto ILIKE :tipo', {
        tipo: `%${tipo}%`,
      })
    }

    if (haberMensual) {
      query.andWhere('escalaSalarial.haberMensual = :haberMensual', {
        haberMensual,
      })
    }
    if (unidadOrganizacional) {
      query.andWhere(
        'unidadOrganizacional.nombre ILIKE :unidadOrganizacional',
        {
          unidadOrganizacional: `%${unidadOrganizacional}%`,
        }
      )
    }

    return query.getManyAndCount()
  }

  async insertar(
    puestoEventual: CrearPuestoEventualDto[],
    usuarioAuditoria: string,
    trasaction?: EntityManager
  ) {
    const repo = trasaction
      ? trasaction.getRepository(PuestoEventual)
      : this.dataSource.getRepository(PuestoEventual)

    const puestosEventuales = puestoEventual.map(
      (puesto) =>
        new PuestoEventual({
          nombre: puesto.nombre,
          tipoPuesto: puesto.tipoPuesto,
          idUnidadOrganizacional: puesto.idUnidadOrganizacional,
          idEscalaSalarial: puesto.idEscalaSalarial,
          usuarioCreacion: usuarioAuditoria,
        })
    )

    return (await repo.insert(puestosEventuales)).identifiers
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }
}
