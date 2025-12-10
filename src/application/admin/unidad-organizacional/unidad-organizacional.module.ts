import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { TypeOrmModule } from '@nestjs/typeorm'
import { UnidadOrganizacionalRepository } from './repository'
import { UnidadOrganizacional } from './entity'
import { UnidadOrganizacionalService } from './service'
import { GestionRepository } from '../gestion/repository'
import { RegionalRepository } from '../regionales/repository'
import { NivelRepository } from '../niveles/repository'

@Module({
  imports: [TypeOrmModule.forFeature([UnidadOrganizacional]), ConfigModule],
  exports: [UnidadOrganizacionalService],
  controllers: [],
  providers: [
    UnidadOrganizacionalService,
    UnidadOrganizacionalRepository,
    GestionRepository,
    RegionalRepository,
    NivelRepository,
  ],
})
export class UnidadOrganizacionalModule {}
