import { Module } from '@nestjs/common'
import { RegionalModule } from './regionales/regionales.module'
import { EscalaSalarialModule } from './escala-salarial/escala-salarial.module'
import { EntidadModule } from './entidades/entidad.module'
import { PuestoModule } from './puesto/puesto.module'
import { UnidadOrganizacionalModule } from './unidad-organizacional/unidad-organizacional.module'
import { GestionModule } from './gestion/gestion.module'
import { NivelesModule } from './niveles/niveles.module'
import { DocumentosModule } from './documentos/documentos.module'

@Module({
  imports: [
    RegionalModule,
    EscalaSalarialModule,
    EntidadModule,
    PuestoModule,
    UnidadOrganizacionalModule,
    GestionModule,
    NivelesModule,
    DocumentosModule,
  ],
})
export class AdminModule {}
