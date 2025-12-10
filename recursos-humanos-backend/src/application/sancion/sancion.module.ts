import { Module } from '@nestjs/common'
import { UsuarioRepository } from '../../core/usuario/repository/usuario.repository'

import { FechaCorteService } from '../control-asistencia/service/fecha-corte.service'
import { FechaCorteRepository } from '../control-asistencia/repository/fecha-corte.repository'

import { HorarioRepository } from '../control-asistencia/repository/horario.repository'
import { ConfiguracionSistemaRepository } from '../configuracion-sistema/configuracion-sistema.repository'
import { AsistenciaRepository } from '../control-asistencia/repository/asistencia.repository'

@Module({
  controllers: [],
  providers: [
    UsuarioRepository,
    AsistenciaRepository,
    UsuarioRepository,
    FechaCorteService,
    FechaCorteRepository,
    ConfiguracionSistemaRepository,
    HorarioRepository,
  ],
  imports: [],
  exports: [],
})
export class SancionModule {}
