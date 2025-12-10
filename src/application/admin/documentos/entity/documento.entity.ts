import {
  BeforeInsert,
  Check,
  Column,
  Entity,
  PrimaryGeneratedColumn,
} from 'typeorm'

import dotenv from 'dotenv'

import { AuditoriaEntity } from 'src/common/entity/auditoria.entity'
import { EstadoDocumentos } from 'src/common/constants'

dotenv.config()

export const DocumentoEstado = {
  ACTIVO: EstadoDocumentos.ACTIVO,
  INACTIVO: EstadoDocumentos.INACTIVO,
}

@Check(`_estado IN ('ACTIVO', 'INACTIVO')`)
@Entity('documentos', { schema: process.env.DB_SCHEMA_USUARIOS })
export class Documento extends AuditoriaEntity {
  @PrimaryGeneratedColumn({
    type: 'bigint',
    comment: 'Identificador de la tabla',
  })
  id: string

  @Column({ comment: 'Nombre del documento' })
  nombre: string

  @Column({ name: 'nombre_publico', comment: 'Nombre publico del documento' })
  nombrePublico: string

  @Column({ name: 'tipo', comment: 'Tipo de documento' })
  tipo: string

  @Column({ name: 'id_usuario', comment: 'Tipo de documento' })
  idUsuario: string

  @BeforeInsert()
  insertarEstado() {
    this.estado = this.estado || DocumentoEstado.ACTIVO
  }

  constructor(data?: Partial<Documento>) {
    super(data)
  }
}
