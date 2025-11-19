import { Injectable } from '@nestjs/common'
import { EscalaSalarialRepository } from 'src/application/admin/escala-salarial/repository'
import { GestionRepository } from 'src/application/admin/gestion/repository'
import { NivelRepository } from 'src/application/admin/niveles/repository'
import { RegionalRepository } from 'src/application/admin/regionales/repository'
import { UnidadOrganizacionalRepository } from 'src/application/admin/unidad-organizacional/repository'
import { BaseService } from 'src/common/base'
import { PuestoRepository } from '../../admin/puesto/repository'
import { EntidadService } from 'src/application/admin/entidades/service'

@Injectable()
export class SincronizacionService extends BaseService {
  constructor(
    private gestionRepositorio: GestionRepository,
    private escalaSalarialRepositorio: EscalaSalarialRepository,
    private regionalRepositorio: RegionalRepository,
    private unidadOrganizacionalRepositorio: UnidadOrganizacionalRepository,
    private nivelRepositorio: NivelRepository,
    private puestoRepository: PuestoRepository,
    private entidadServicio: EntidadService
  ) {
    super()
  }

  async listarActiva() {
    const gestionVigente = await this.gestionRepositorio.obtenerGestionActiva()

    if (!gestionVigente) {
      throw new Error('No existe gestion activa')
    }

    const escalaSalarialVigente =
      await this.escalaSalarialRepositorio.obtenerEscalasSalarialesPorGestion(
        gestionVigente.id
      )
    if (!escalaSalarialVigente) {
      throw new Error('No existe escala salarial activa')
    }
    const regionalesVigente =
      await this.regionalRepositorio.obtenerRegionalesPorIdGestion(
        gestionVigente.id
      )
    if (!regionalesVigente) {
      throw new Error('No existe gestion regionales activa')
    }
    const unidadPadreVigente =
      await this.unidadOrganizacionalRepositorio.buscarNodoPadrePorIdGestion(
        gestionVigente.id
      )

    if (!unidadPadreVigente) {
      throw new Error('No existe unidad organizacional padre')
    }
    /*
    const unidadesOrganizacionalesVigentes =
      await this.unidadOrganizacionalRepositorio.listarOrganigramaConPuestos(
        unidadPadreVigente
      )
    if (!unidadesOrganizacionalesVigentes) {
      throw new Error('No existe unidad organizacional activas')
    }
    */
    const unidadesOrganizacionalesSincronizacion =
      await this.unidadOrganizacionalRepositorio.listarModificados(
        gestionVigente.id
      )
    if (!unidadesOrganizacionalesSincronizacion) {
      throw new Error('No es posible sincronizar unidad organizacional activas')
    }

    const puestosVigentes = await this.puestoRepository.listarConsumibles(
      gestionVigente.id
    )
    if (!puestosVigentes) {
      throw new Error('No existes puestos activos')
    }

    const nivelesGestionVigente =
      await this.nivelRepositorio.obtenerNivelesPorIdGestion(gestionVigente.id)
    /*
    await this.escalaSalarialRepositorio.sincronizado(gestionVigente.id)

    await this.unidadOrganizacionalRepositorio.sincronizado(
      unidadesOrganizacionalesVigentes.idGestion
    )
    
    await this.puestoRepository.sincronizado()
    */
    return {
      gestion: gestionVigente,
      escalaSalarial: escalaSalarialVigente,
      regionales: regionalesVigente,
      niveles: nivelesGestionVigente,
      unidadesOrganizacionales: unidadesOrganizacionalesSincronizacion,
      puestos: puestosVigentes,
    }
  }
  async obtnerVersionGestion() {
    const gestionVigente = await this.gestionRepositorio.obtenerGestionActiva()

    if (!gestionVigente) {
      throw new Error('No existe gestion activa')
    }
    return gestionVigente
  }

  async obtenerEntidad() {
    return await this.entidadServicio.obtenerEntidad()
  }
}
