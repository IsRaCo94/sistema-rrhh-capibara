import { Module } from '@nestjs/common'
import { RegionalService } from './service'
import { TypeOrmModule } from '@nestjs/typeorm'
import { RegionalRepository } from './repository'
import { Regional } from './entity'
import { ParametroRepository } from 'src/application/parametro/repository'

@Module({
  imports: [TypeOrmModule.forFeature([Regional])],
  providers: [RegionalService, RegionalRepository, ParametroRepository],
  exports: [RegionalService],
})
export class RegionalModule {}
