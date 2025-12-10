import { Injectable, NotFoundException } from '@nestjs/common'
import { DataSource } from 'typeorm'
import { PermisoEspecialDto } from '../dto/permiso-especial.dto'
import { FlujoPermisoEspecial } from '../entity/permiso-especial.entity'
import { PermisoEspecialRepository } from '../repository/permiso-especial.repository'
import { PaginacionQueryDto } from '../../../common/dto/paginacion-query.dto'

@Injectable()
export class PermisoEspecialService {
  constructor(
    private repoPermisoEspecial: PermisoEspecialRepository,
    private dataSource: DataSource
  ) {}

  async listar(idUnidadOrg: string, paginacionQueryDto: PaginacionQueryDto) {
    return await this.repoPermisoEspecial.listarv3(
      idUnidadOrg,
      paginacionQueryDto
    )
  }

  async add(data: PermisoEspecialDto, idUsuario: string) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()

    try {
      const newPermiso = new FlujoPermisoEspecial()
      newPermiso.idUnidadOrg = data.idUnidadOrg
      newPermiso.tipoPermisos = data.tipoPermisos
      newPermiso.areas = data.areas
      newPermiso.idRolPara = data.idRolPara
      newPermiso.idRolVia = data.idRolVia ? data.idRolVia : null
      newPermiso.tipo = 'P'
      newPermiso.usuarioCreacion = idUsuario
      newPermiso.fechaCreacion = new Date()

      const addPermiso = await this.repoPermisoEspecial.add(
        newPermiso,
        transaction.manager
      )

      await transaction.commitTransaction()
      return addPermiso
    } catch (err) {
      await transaction.rollbackTransaction()
      throw new NotFoundException(err.message)
    } finally {
      await transaction.release()
    }
  }
  async update(data: PermisoEspecialDto, idUsuario: string) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()

    try {
      const addPermiso = await this.repoPermisoEspecial.update(
        data,
        idUsuario,
        transaction.manager
      )
      if (addPermiso.affected === 0) {
        throw new NotFoundException(
          'No se encontró información con los datos proporcionados.'
        )
      }

      await transaction.commitTransaction()
      return addPermiso
    } catch (err) {
      await transaction.rollbackTransaction()
      throw new NotFoundException(err.message)
    } finally {
      await transaction.release()
    }
  }
  async getPermisoUsuario(idUsuario: string) {
    return await this.repoPermisoEspecial.getPermisoUsuario(idUsuario)
  }

  async eliminar(idPermisoEspecial: string, idUsuario: string) {
    const transaction = this.dataSource.createQueryRunner()
    await transaction.connect()
    await transaction.startTransaction()
    try {
      await this.repoPermisoEspecial.eliminarPermisoEspecial(
        idPermisoEspecial,
        idUsuario,
        transaction.manager
      )
      await transaction.commitTransaction()
    } catch (error) {
      await transaction.rollbackTransaction()
      throw new NotFoundException(
        `No se encontro el permiso especial con id: ${idPermisoEspecial}`
      )
    } finally {
      await transaction.release()
    }
  }
}
