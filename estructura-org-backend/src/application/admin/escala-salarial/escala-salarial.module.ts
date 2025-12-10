import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { EscalaSalarial } from './entity'
import { EscalaSalarialRepository } from './repository'
import { EscalaSalarialService } from './service'

@Module({
  controllers: [],
  providers: [EscalaSalarialService, EscalaSalarialRepository],
  imports: [TypeOrmModule.forFeature([EscalaSalarial])],
  exports: [EscalaSalarialService],
})
export class EscalaSalarialModule {}
