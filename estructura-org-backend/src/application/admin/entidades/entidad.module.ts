import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Entidad } from './entity'
import { EntidadController } from './controller'
import { EntidadService } from './service'
import { EntidadRepository } from './repository'
import { ExternalServicesModule } from '../../../core/external-services/external.module'
import { AuthorizationModule } from '../../../core/authorization/authorization.module'
import { RegionalModule } from '../regionales/regionales.module'
import { UnidadOrganizacionalModule } from '../unidad-organizacional/unidad-organizacional.module'
import { ArchivoService } from 'src/common/lib/archivo.service'

@Module({
  imports: [
    TypeOrmModule.forFeature([Entidad]),
    ConfigModule,
    UnidadOrganizacionalModule,
    AuthorizationModule,
    ExternalServicesModule,
    RegionalModule,
  ],
  exports: [EntidadService],
  controllers: [EntidadController],
  providers: [EntidadService, EntidadRepository, ArchivoService],
})
export class EntidadModule {}
