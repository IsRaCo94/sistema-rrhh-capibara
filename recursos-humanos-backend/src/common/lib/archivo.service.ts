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
import sharp from 'sharp'
import { DIMENSION_FOTO_USUARIO } from '../constants'

@Injectable()
export class ArchivoService extends BaseService {
  constructor() {
    super()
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

  escribirArchivo(
    directorio: string | undefined,
    nombre: string,
    buffer: Buffer
  ) {
    return new Promise((resolve, reject) => {
      try {
        if (!directorio) {
          throw new PreconditionFailedException(
            'La variable de entorno no ha sido configurada.'
          )
        }
        if (!existsSync(directorio)) {
          throw new PreconditionFailedException(
            'El directorio de archivos no ha sido configurado'
          )
        }

        const writeStream = createWriteStream(`${directorio}${nombre}`)

        writeStream.write(buffer, (error) => {
          if (error) {
            this.logger.error(`Error escribiendo archivo: ${error}`)
            return reject(
              new PreconditionFailedException(
                `Ocurrio un error al guardar el archivo: ${error}`
              )
            )
          }
        })

        writeStream.on('error', (error) => {
          this.logger.error(`Error escribiendo archivo: ${error}`)
          return reject(
            new PreconditionFailedException(
              `Ocurrio un error al guardar, archivo corrupto: ${error}`
            )
          )
        })

        writeStream.on('finish', () => {
          resolve(true)
        })

        writeStream.end()
      } catch (error) {
        reject(new Error(error))
      }
    })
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

  async redimensionarImagenBase64(
    base64Imagen: string | undefined | null,
    width: number,
    height: number,
    options?: {
      fit?: keyof sharp.FitEnum // 'cover', 'contain', 'fill', 'inside', 'outside'
      position?: keyof sharp.GravityEnum // 'center', 'north', 'south', etc.
      background?: sharp.Color // Color para el fondo si hay bordes (ej: { r: 255, g: 255, b: 255 })
    }
  ) {
    try {
      if (base64Imagen === undefined || base64Imagen === null) {
        throw new PreconditionFailedException(
          `El valor de la imagen es nulo o no definido.`
        )
      }
      const base64Data = base64Imagen.replace(/^data:image\/\w+;base64,/, '')
      const imagenBuffer = Buffer.from(base64Data, 'base64')
      const resizedBuffer = await sharp(imagenBuffer)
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
      throw new Error(`Ocurrió un error al redimensionar la imágen ${error}`)
    }
  }

  leerArchivo(directorio: string, nombre: string) {
    const rutaBase = directorio
    const ruta = path.join(rutaBase + nombre)
    const fileStream = createReadStream(ruta)
    return new StreamableFile(fileStream)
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

  eliminarArchivo(directorio: string, nombre: string) {
    try {
      if (!directorio) {
        throw new PreconditionFailedException(
          'La variable de entorno no ha sido configurada.'
        )
      }
      if (!existsSync(`${directorio}${nombre}`)) {
        throw new PreconditionFailedException('No se encontró el archivo.')
      } else {
        //TODO: Analizar el uso de unlink, el callback devuelve un error cuando elimina exitosamente un archivo.
        const eliminarArchivo = unlinkSync(`${directorio}${nombre}`)
        this.logger.info(`Se eliminó el archivo ${directorio}${nombre}`)
        return eliminarArchivo
      }
    } catch (error) {
      throw new Error(error)
    }
  }

  async obtenerArchivoBase64(rutaBase: string | undefined, nombre: string) {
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
