import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { BiometricosController } from './controller/biometrico.controller'
import { BiometricoService } from './services/biometrico.service'
import { BiometricoRepository } from './repository/biometrico.repository'
import { MarcacionRepository } from '../control-asistencia/repository/marcacion.repository'
import { BiometricoAgeticModule } from '../../../src/core/external-services/biometrico/biometrico.module'
import { ZKTecoModule } from '../../../src/core/external-services/zkteco/zkteco.module'
import { BiometricoAgeticController } from './controller/biometrico-agetic.controller'
import { UsuarioRepository } from '../../core/usuario/repository/usuario.repository'
import { UsuarioRolRepository } from '../../core/authorization/repository/usuario-rol.repository'
import { Biometrico } from './entity/biometrico.entity'
import { BiometricoUsuario } from '../../core/usuario/entity/biometrico-usuario.entity'

@Module({
  controllers: [BiometricosController, BiometricoAgeticController],
  providers: [
    BiometricoService,
    BiometricoRepository,
    MarcacionRepository,
    UsuarioRepository,
    UsuarioRolRepository,
  ],
  imports: [
    TypeOrmModule.forFeature([Biometrico, BiometricoUsuario]),
    BiometricoAgeticModule,
    ZKTecoModule,
  ],
  exports: [],
})
export class BiometricoModule {}
