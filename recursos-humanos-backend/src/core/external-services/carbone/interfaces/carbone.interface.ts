import { ReadStream } from 'fs'

export interface CarboneInterface<T> {
  datosARenderizar: T
  plantilla: ReadStream
}
