import { Module } from '@nestjs/common'
import { NivelesService } from './service/niveles.service'
import { NivelRepository } from './repository/nivel.repository'
import { TypeOrmModule } from '@nestjs/typeorm'
import { Nivel } from './entities/nivel.entity'
import { GestionRepository } from '../gestion/repository'

@Module({
  imports: [TypeOrmModule.forFeature([Nivel])],
  providers: [NivelesService, NivelRepository, GestionRepository],
  exports: [NivelesService, NivelRepository],
})
export class NivelesModule {}
