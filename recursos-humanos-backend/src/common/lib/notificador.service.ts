import { exec } from 'child_process'
import { PreconditionFailedException } from '@nestjs/common'
import { createReadStream, createWriteStream } from 'fs'
import crypto from 'crypto'
import { TiposArchivos } from '../constants'

export class NotificadorService {
  static encriptarSimetricamente = async (
    valor: string | number,
    llave: string,
    iv: string
  ): Promise<string> => {
    try {
      if (!valor)
        throw new PreconditionFailedException(
          'El valor que se desea encriptar es nulo.'
        )

      const comando = `echo -n ${valor} | openssl enc -aes-256-cbc -e -K ${llave} -iv ${iv} -nosalt -out /dev/stdout | xxd -p -c 256`

      return new Promise((resolve, reject) => {
        exec(comando, (error, stdout, stderr) => {
          if (error) {
            return reject(error)
          }
          if (stderr) {
            return reject(stderr)
          }
          resolve(stdout)
        })
      })
    } catch (error) {
      throw new Error(error)
    }
  }

  static obtenerHashArchivoPorRuta = async (ruta: string) => {
    return new Promise((resolve, reject) => {
      const hash = crypto.createHash('sha256')
      createReadStream(ruta)
        .on('error', reject)
        .on('data', (chunk) => hash.update(chunk))
        .on('end', () => resolve(hash.digest('hex')))
    })
  }

  static obtenerHashDeBuffer = (buffer: Buffer) => {
    const hash = crypto.createHash('sha256')
    hash.update(buffer)
    return hash.digest('hex')
  }

  static obtenerLlave = async (): Promise<string> => {
    try {
      const longitudLlave = 256
      return new Promise((resolve, reject) => {
        exec(
          `openssl rand -hex $((${longitudLlave / 8}))`,
          (error, stdout, stderr) => {
            if (error) {
              return reject(error)
            }
            if (stderr) {
              return reject(stderr)
            }
            resolve(stdout.trim())
          }
        )
      })
    } catch (error) {
      throw new Error(error)
    }
  }

  static obtenerVectorInicializacion = async (): Promise<string> => {
    try {
      return new Promise((resolve, reject) => {
        exec('openssl rand -hex 16', (error, stdout, stderr) => {
          if (error) {
            return reject(error)
          }
          if (stderr) {
            return reject(stderr)
          }
          resolve(stdout.trim())
        })
      })
    } catch (error) {
      throw new Error(error)
    }
  }

  static obtenerDatosEncriptacionSimetrica = async () => {
    return {
      llave: await this.obtenerLlave(),
      iv: await this.obtenerVectorInicializacion(),
    }
  }

  static escribirArchivo = async (
    directorio: string,
    nombre: string,
    extension: TiposArchivos,
    buffer: Buffer
  ): Promise<boolean> => {
    return new Promise((resolve, reject) => {
      try {
        if (directorio.length === 0) {
          throw new PreconditionFailedException(
            'La variable de entorno no ha sido configurada.'
          )
        }

        const writeStream = createWriteStream(directorio + nombre + extension)

        writeStream.write(buffer, (error: Error) => {
          if (error) {
            return reject(
              new PreconditionFailedException(
                `Ocurrio un error al guardar el archivo: ${error}`
              )
            )
          }
        })

        writeStream
          .on('error', (error) => {
            return reject(
              new PreconditionFailedException(`Ocurrió un error: ${error}`)
            )
          })
          .on('finish', () => {
            resolve(true)
          })
          .end()
      } catch (error) {
        throw new PreconditionFailedException(error)
      }
    })
  }
}
