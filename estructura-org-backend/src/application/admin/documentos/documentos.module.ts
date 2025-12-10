import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'

import { DocumentosController } from './documentos.controller'
import { Documento } from './entity/documento.entity'
import { DocumentoService } from './documentos.service'
import { ArchivoService } from 'src/common/lib/archivo.service'
import { DocumentoRepository } from './documentos.respository'

@Module({
  imports: [TypeOrmModule.forFeature([Documento])],
  providers: [DocumentoService, DocumentoRepository, ArchivoService],
  controllers: [DocumentosController],
  exports: [DocumentoService],
})
export class DocumentosModule {}
