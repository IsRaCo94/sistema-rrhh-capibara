import { Module } from '@nestjs/common'
import { ConfigModule } from '@nestjs/config'
import { UnidadOrganizacionalModule } from 'src/application/admin/unidad-organizacional/unidad-organizacional.module'
import { GestionModule } from '../admin/gestion/gestion.module'
import { GestionRepository } from '../admin/gestion/repository'
import { EscalaSalarialRepository } from '../admin/escala-salarial/repository'
import { UnidadOrganizacionalRepository } from '../admin/unidad-organizacional/repository'
import { PuestoModule } from '../admin/puesto/puesto.module'
import { RegionalRepository } from '../admin/regionales/repository'
import { SincronizacionController } from './controller/sincronizacion.controller'
import { SincronizacionService } from './service/sincronizacion.service'
import { NivelRepository } from '../admin/niveles/repository'
import { PuestoRepository } from '../admin/puesto/repository'
import { EntidadModule } from '../admin/entidades/entidad.module'
import { ApiKeyGuard } from 'src/core/authentication/guards/api-key.guard'

@Module({
  imports: [
    ConfigModule,
    UnidadOrganizacionalModule,
    GestionModule,
    PuestoModule,
    EntidadModule,
  ],
  controllers: [SincronizacionController],
  providers: [
    SincronizacionService,
    GestionRepository,
    EscalaSalarialRepository,
    UnidadOrganizacionalRepository,
    RegionalRepository,
    NivelRepository,
    PuestoRepository,
    ApiKeyGuard,
  ],
  exports: [SincronizacionService],
})
export class SincronizacionModule { }
