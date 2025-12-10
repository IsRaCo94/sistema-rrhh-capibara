import { DataSource, EntityManager } from 'typeorm'
import { Persona } from '../entity/persona.entity'
import { PersonaDto } from '../dto/persona.dto'
import { Status } from '../../../common/constants'
import { Injectable } from '@nestjs/common'

@Injectable()
export class PersonaRepository {
  constructor(private readonly dataSource: DataSource) {}

  async buscarPersonaPorCI(persona: PersonaDto) {
    return await this.dataSource
      .getRepository(Persona)
      .createQueryBuilder('persona')
      .where('persona.nro_documento = :ci', { ci: persona.nroDocumento })
      .getOne()
  }

  async buscarPersonaPorDocumento(
    tipoDocumento: string,
    numeroDocumento: string
  ) {
    return await this.dataSource
      .getRepository(Persona)
      .createQueryBuilder('p')
      .where('p.nro_documento = :numeroDocumento', { numeroDocumento })
      .andWhere('p.tipo_documento = :tipoDocumento', { tipoDocumento })
      .andWhere('p.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async buscarPersonaPorCorreo(correo: string) {
    return await this.dataSource
      .getRepository(Persona)
      .createQueryBuilder('persona')
      .where('persona.correoElectronicoPersonal = :correo', { correo })
      .getOne()
  }

  async crearPersona(
    persona: PersonaDto,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const personaResult = await transaction.getRepository(Persona).save(
      new Persona({
        nombres: persona?.nombres,
        primerApellido: persona?.primerApellido,
        segundoApellido: persona?.segundoApellido,
        nroDocumento: persona?.nroDocumento,
        correoElectronicoPersonal: persona?.correoElectronicoPersonal,
        fechaNacimiento: persona?.fechaNacimiento,
        telefono: persona?.telefono,
        tipoDocumento: persona.tipoDocumento,
        genero: persona?.genero,
        usuarioCreacion: usuarioAuditoria,
      })
    )
    return personaResult
  }

  async registrarPersona(persona: PersonaDto, usuarioAuditoria: string) {
    const personaRepo = this.dataSource.getRepository(Persona)

    const personaResult = await personaRepo.save(
      new Persona({
        nombres: persona?.nombres,
        primerApellido: persona?.primerApellido,
        segundoApellido: persona?.segundoApellido,
        nroDocumento: persona?.nroDocumento,
        correoElectronicoPersonal: persona?.correoElectronicoPersonal,
        fechaNacimiento: persona?.fechaNacimiento,
        telefono: persona?.telefono,
        tipoDocumento: persona.tipoDocumento,
        genero: persona?.genero,
        usuarioCreacion: usuarioAuditoria,
      })
    )

    return personaResult
  }
  async buscarPersonaPorId(id: string) {
    return await this.dataSource
      .getRepository(Persona)
      .createQueryBuilder('persona')
      .where('persona.id = :id', { id: id })
      .getOne()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }
}
