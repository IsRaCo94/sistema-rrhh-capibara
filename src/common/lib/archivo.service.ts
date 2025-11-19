import {
  Injectable,
  PreconditionFailedException,
  StreamableFile,
} from '@nestjs/common'
import fs, {
  createWriteStream,
  existsSync,
  createReadStream,
  unlinkSync,
} from 'fs'
import { BaseService } from '../base/base-service'
import path from 'path'
import { DIMENSION_FOTO_USUARIO } from '../constants'
import sharp from 'sharp'

@Injectable()
export class ArchivoService extends BaseService {
  constructor() {
    super()
  }
  escribirArchivo(
    directorio: string | undefined,
    nombre: string,
    buffer: Buffer
  ) {
    if (!directorio) {
      throw new PreconditionFailedException(
        'La variable de entorno no ha sido configurada.'
      )
    }
    if (!existsSync(directorio)) {
      throw new PreconditionFailedException(
        'El directorio de archivos logos no ha sido configurado'
      )
    }
    try {
      const writeStream = createWriteStream(`${directorio}${nombre}`)
      writeStream.write(buffer)
      writeStream.on('error', (error) => {
        this.logger.error(error)
        throw new PreconditionFailedException(
          'El directorio de archivos logos no ha sido configurado'
        )
      })
      writeStream.close()
      writeStream.end()
    } catch (error) {
      throw new PreconditionFailedException(
        'El archvio no pudo ser escrito en el directorio de archivos.'
      )
    }
  }

  leerArchivo(directorio: string, nombre: string) {
    const rutaBase = directorio
    const ruta = path.join(rutaBase + nombre)
    const fileStream = createReadStream(ruta)
    return new StreamableFile(fileStream)
  }

  eliminarArchivo(directorio: string | undefined, nombre: string) {
    if (!directorio)
      throw new PreconditionFailedException(
        'Variable de entorno para archivos no configurada'
      )
    if (!existsSync(`${directorio}${nombre}`)) {
      throw new PreconditionFailedException('No se encontró el archivo.')
    }
    try {
      //TO DO: Analizar el uso de unlink, el callback devuelve un error cuando elimina exitosamente un archivo.
      const eliminarArchivo = unlinkSync(`${directorio}${nombre}`)
      this.logger.info(`Se eliminó el archivo ${directorio}${nombre}`)
      return eliminarArchivo
    } catch (error) {
      throw new Error(error)
    }
  }

  existeArchivoFisico(directorio: string, nombre: string) {
    const rutaBase = directorio
    const ruta = path.join(rutaBase + nombre)
    if (fs.existsSync(ruta)) {
      return true
    } else {
      return false
    }
  }

  async escribirArchivoImagen(
    directorio: string | undefined,
    nombre: string,
    bufferOriginal: Buffer
  ) {
    const dimension = DIMENSION_FOTO_USUARIO
    const buffer = await this.redimensionarImagen(
      bufferOriginal,
      dimension,
      dimension
    )
    this.escribirArchivo(directorio, nombre, buffer)
  }

  async redimensionarImagen(
    bufferOrPath: Buffer | string,
    width: number,
    height: number,
    options?: {
      fit?: keyof sharp.FitEnum
      position?: keyof sharp.GravityEnum
      background?: sharp.Color
    }
  ) {
    try {
      const resizedBuffer = await sharp(bufferOrPath)
        .resize({
          width,
          height,
          fit: options?.fit || 'cover',
          position: options?.position || 'center',
          background: options?.background,
        })
        .toBuffer()

      return resizedBuffer
    } catch (error) {
      throw new Error(
        `Ocurrió un error al redimensionar la imagen: ${error.message}`
      )
    }
  }

  obtenerArchivoBase64(rutaBase: string | undefined, nombre: string) {
    try {
      if (!rutaBase) return ''
      const ruta = path.join(rutaBase + nombre)
      const fileBuffer = fs.readFileSync(ruta)

      return fileBuffer.toString('base64')
    } catch (error) {
      return ''
    }
  }
}
