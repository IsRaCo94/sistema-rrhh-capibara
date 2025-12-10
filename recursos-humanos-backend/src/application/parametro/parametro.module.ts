import { Module } from '@nestjs/common'
import { ParametroController } from './parametro.controller'
import { ParametroService } from './parametro.service'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ParametroRepository } from './parametro.repository'
import { Parametro } from './parametro.entity'
import { IsValueInParameterByGroupRule } from '../../common/validation/parametro-codigo.validator'

@Module({
  controllers: [ParametroController],
  providers: [
    ParametroService,
    ParametroRepository,
    IsValueInParameterByGroupRule,
  ],
  imports: [TypeOrmModule.forFeature([Parametro])],
  exports: [ParametroRepository],
})
export class ParametroModule {}
