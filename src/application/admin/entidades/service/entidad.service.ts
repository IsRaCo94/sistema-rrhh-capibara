import { EntityManager } from 'typeorm'
import { BaseService } from '../../../../common/base'
import {
  ConflictException,
  Inject,
  Injectable,
  PreconditionFailedException,
} from '@nestjs/common'
import { EntidadRepository } from '../repository'
import { Messages } from '../../../../common/constants/response-messages'
import { CrearEntidadDto, EditarEntidadDto } from '../dto'
import { ArchivoService } from 'src/common/lib/archivo.service'
import { cleanText } from 'src/common/utils/file-upload.utils'
import * as fs from 'fs'
import * as path from 'path'
import { TextService } from 'src/common/lib/text.service'
import { extname, basename } from 'path'

@Injectable()
export class EntidadService extends BaseService {
  constructor(
    @Inject(EntidadRepository)
    private entidadRepositorio: EntidadRepository,
    private archivoService: ArchivoService
  ) {
    super()
  }

  async crearEntidad(
    datos: CrearEntidadDto,
    usuarioAuditoria: string,
    logos: Array<Express.Multer.File>,
    transaction?: EntityManager
  ): Promise<void> {
    const entidadExiste = await this.entidadRepositorio.buscarEntidad()

    if (entidadExiste) {
      throw new PreconditionFailedException(Messages.ENTIDAD_ALREADY_EXISTS)
    }

    const ejecutarOperacion = async (
      transaction: EntityManager
    ): Promise<void> => {
      let nombreImagen

      const logo = logos?.[0]
      if (logo) {
        const uuid = TextService.generateUuid().split('-')[0]
        const extension = extname(logo.originalname)
        const baseName = basename(logo.originalname, extension)
        const cleanedName = cleanText(baseName)
        nombreImagen = `${uuid}_${cleanedName}${extension}`

        await this.archivoService.escribirArchivo(
          process.env.STORAGE_LOGO_PATH,
          nombreImagen,
          logo.buffer
        )
      }

      await this.entidadRepositorio.crear(
        datos,
        usuarioAuditoria,
        nombreImagen,
        transaction
      )
    }

    return transaction
      ? await ejecutarOperacion(transaction)
      : await this.entidadRepositorio.runTransaction(ejecutarOperacion)
  }

  async actualizarEntidad(
    id: string,
    datos: EditarEntidadDto,
    usuarioAuditoria: string,
    logos: Array<Express.Multer.File>,
    transaction?: EntityManager
  ) {
    const shortUuid = TextService.generateUuid().split('-')[0]
    const entidad = await this.entidadRepositorio.buscarEntidad(transaction)
    if (!entidad) {
      throw new PreconditionFailedException(Messages.ENTIDAD_NOT_FOUND)
    }

    let nombreImagen = entidad.logo

    if (logos[0]) {
      nombreImagen = `${shortUuid}_${cleanText(logos[0].originalname)}`

      this.archivoService.escribirArchivo(
        process.env.STORAGE_LOGO_PATH,
        nombreImagen,
        logos[0].buffer
      )

      try {
        if (entidad.logo) {
          this.archivoService.eliminarArchivo(
            process.env.STORAGE_LOGO_PATH,
            entidad.logo
          )
        }
      } catch (error) {
        this.logger.info(`Error al eliminar archivo: ${error}`)
      }
    }

    const op = async (transaction: EntityManager) => {
      await this.entidadRepositorio.actualizar(
        id,
        datos,
        usuarioAuditoria,
        nombreImagen,
        transaction
      )
      return { id }
    }

    return transaction
      ? await op(transaction)
      : await this.entidadRepositorio.runTransaction(op)
  }

  async verificarEntidad() {
    const respuesta = await this.entidadRepositorio.buscarEntidad()
    if (!respuesta) {
      throw new ConflictException(Messages.ENTIDAD_NOT_FOUND)
    }
    if (respuesta && respuesta.logo) {
      respuesta.logo = this.obtenerPorNombreBase64(
        respuesta.logo,
        process.env.STORAGE_LOGO_PATH
      )
    }
    return respuesta
  }

  async obtenerEntidad() {
    const datosEntidad = await this.entidadRepositorio.buscarEntidad()
    let logoBase64: string | null = ''
    if (!datosEntidad) {
      throw new PreconditionFailedException(Messages.ENTIDAD_NOT_FOUND)
    }
    if (datosEntidad.logo) {
      logoBase64 = this.obtenerPorNombreBase64(
        datosEntidad.logo,
        process.env.STORAGE_LOGO_PATH
      )
    }
    return {
      ...datosEntidad,
      logoBase64,
    }
  }

  private obtenerPorNombreBase64(
    nombre: string,
    directorio: string | undefined
  ) {
    if (!directorio) {
      throw new PreconditionFailedException(
        'La variable de entorno no ha sido configurada.'
      )
    }
    try {
      const ruta = path.join(directorio, nombre)
      if (fs.existsSync(ruta)) {
        const fileBuffer = fs.readFileSync(ruta)
        return fileBuffer.toString('base64')
      }
    } catch (error) {
      this.logger.info(`logo no encontrado: ${error}`)
    }

    return null
  }
}
