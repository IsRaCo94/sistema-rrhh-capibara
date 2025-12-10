import { Inject, Injectable, PreconditionFailedException } from '@nestjs/common'
import { BaseService } from '../../../common/base/base-service'
import { EntidadRepository } from '../repository/entidad.repository'
import { WaraService } from '../../../core/external-services/wara/wara.service'
import { EntityManager } from 'typeorm'
import { ArchivoService } from '../../../common/lib/archivo.service'
import { Entidad } from '../entity'
import { EntidadDto, EntidadLogoDto } from '../dto/entidad.dto'
import { DocumentoService } from '../../../application/solicitud-salida/service/documento.service'
import { TextService } from '../../../common/lib/text.service'
import { formatoValidoImagen, TiposDocumento } from '../../../common/constants'
import path from 'path'

@Injectable()
export class EntidadService extends BaseService {
  constructor(
    @Inject(EntidadRepository)
    private entidadRepositorio: EntidadRepository,
    private waraServicio: WaraService,
    private archivoServicio: ArchivoService,
    private documentoService: DocumentoService
  ) {
    super()
  }

  async listarEntidades() {
    const dataEntidad: EntidadLogoDto[] =
      await this.entidadRepositorio.listarEntidades()
    if (dataEntidad.length > 0) {
      const entidad = dataEntidad[0]
      if (process.env.STORAGE_NFS_FOTOS_PATH && entidad.documento) {
        const logo = await this.documentoService.obtenerPorNombreBase64(
          entidad.documento.nombre,
          process.env.STORAGE_NFS_FOTOS_PATH
        )
        entidad.logoBase64 = logo
      }
    }
    return dataEntidad
  }

  async entidadActiva() {
    const dataEntidad = await this.entidadRepositorio.listarEntidades()
    if (dataEntidad.length > 0) return dataEntidad[0]
    return undefined
  }

  async obtenerLogoBase64() {
    const entidad: EntidadLogoDto = (
      await this.entidadRepositorio.listarEntidades()
    )[0]

    if (
      process.env.STORAGE_NFS_FOTOS_PATH &&
      entidad &&
      entidad.logo !== '' &&
      entidad.documento?.nombre
    ) {
      const logoBase64 = await this.documentoService.obtenerPorNombreBase64(
        entidad?.documento?.nombre,
        process.env.STORAGE_NFS_FOTOS_PATH
      )

      let pixelBlanco: string | undefined | null

      if (!logoBase64) {
        const rutaImagen = path.join(__dirname, '../../../assets/img/')
        pixelBlanco = await this.documentoService.obtenerPorNombreBase64Assets(
          'pixel-blanco.png',
          rutaImagen
        )
      }

      const imagen = await this.archivoServicio.redimensionarImagenBase64(
        logoBase64 ? logoBase64 : pixelBlanco,
        300,
        300,
        {
          fit: 'contain',
          position: 'center',
          background: { r: 255, g: 255, b: 255, alpha: 0 },
        }
      )

      const base64 = imagen.toString('base64')
      entidad.logoBase64 = base64
    }
    return entidad
  }

  async sincronizarEntidad(usuarioAuditoria: string) {
    const op = async (transaction: EntityManager) => {
      const entidadActual = await this.entidadRepositorio.obtenerEntidadActual()
      const entidadEntrante: EntidadDto | null =
        await this.waraServicio.obtenerEntidad()

      if (!entidadEntrante) {
        throw new PreconditionFailedException(
          'No se pudo obtener la entidad del servicio WARA'
        )
      }
      if (entidadActual) {
        const datosDiferentes = this.compararEntidades(
          entidadActual,
          entidadEntrante
        )
        if (entidadActual.logo !== entidadEntrante.logo) {
          await this.actualizarLogoEntidad(
            entidadActual,
            entidadEntrante,
            usuarioAuditoria,
            transaction
          )
        }
        if (Object.keys(datosDiferentes).length > 0) {
          await this.entidadRepositorio.actualizarEntidad(
            entidadActual.id,
            datosDiferentes,
            usuarioAuditoria,
            transaction
          )
          return {
            finalizado: true,
            mensaje:
              'Los datos de la entidad han sido actualizados con los ultimos datos de WARA',
            datos: datosDiferentes,
          }
        }
        return {
          finalizado: true,
          mensaje:
            'Los datos de la entidad se encuentran actualizados con los ultimos datos de WARA',
        }
      }
      const nuevaEntidad = await this.entidadRepositorio.insertarEntidad(
        entidadEntrante,
        usuarioAuditoria,
        transaction
      )

      const logoEntidad = await this.documentoService.crear(
        {
          nombrePublico: entidadEntrante.logo,
          nombre: `${TextService.generateUuid()}.jpg`,
          idEntidad: nuevaEntidad.id,
          tipo: TiposDocumento.LOGO_ENTIDAD,
        },
        usuarioAuditoria,
        transaction
      )

      await this.crearArchivoEntidadLogo(entidadEntrante, logoEntidad.nombre)

      return {
        finalizado: true,
        mensaje:
          'Los datos de la entidad han sido sincronizados correctamente.',
      }
    }
    return await this.entidadRepositorio.runTransaction(op)
  }

  async crearArchivoEntidadLogo(
    entidadEntrante: EntidadDto,
    nombreLogo: string
  ) {
    if (!process.env.STORAGE_NFS_FOTOS_PATH) {
      throw new PreconditionFailedException(
        'Variable de entorno para imagenes no configurada'
      )
    }
    if (entidadEntrante.logo && entidadEntrante.logoBase64) {
      const extencionObtenida = entidadEntrante.logo.split('.')
      const extension = extencionObtenida[extencionObtenida.length - 1]
      if (!formatoValidoImagen.includes(extension)) {
        throw new PreconditionFailedException('Formato de imagen no valido')
      }

      try {
        this.archivoServicio.escribirArchivo(
          process.env.STORAGE_NFS_FOTOS_PATH,
          nombreLogo,
          Buffer.from(entidadEntrante.logoBase64, 'base64')
        )
        this.logger.info('Logo guardado')
      } catch (error) {
        this.logger.error(`Error al guardar logo de la entidad: ${error}`)
      }
    }
  }

  async actualizarLogoEntidad(
    entidadActual: Entidad,
    entidadEntrante: EntidadDto,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const documentoEntidad = await this.documentoService.obtenerPorIdEntidad(
      entidadActual.id
    )

    if (documentoEntidad) {
      if (!process.env.STORAGE_NFS_FOTOS_PATH) {
        throw new PreconditionFailedException(
          'Variable de entorno para imagenes no configurada'
        )
      }
      try {
        this.documentoService.eliminarArchivoDocumento(
          process.env.STORAGE_NFS_FOTOS_PATH,
          documentoEntidad.nombre
        )
      } catch (error) {
        this.logger.info(`Error al eliminar archivo logo: ${error}`)
      }
      if (entidadEntrante.logo) {
        await this.documentoService.actualizar(
          documentoEntidad.id,
          {
            nombrePublico: entidadEntrante.logo,
          },
          usuarioAuditoria,
          transaction
        )
        await this.crearArchivoEntidadLogo(
          entidadEntrante,
          documentoEntidad.nombre
        )
      }
    } else {
      const logoEntidad = await this.documentoService.crear(
        {
          nombrePublico: entidadEntrante.logo,
          nombre: `${TextService.generateUuid()}.jpg`,
          idEntidad: entidadActual.id,
          tipo: TiposDocumento.LOGO_ENTIDAD,
        },
        usuarioAuditoria,
        transaction
      )

      await this.crearArchivoEntidadLogo(entidadEntrante, logoEntidad.nombre)
    }
  }

  private compararEntidades(entidadActual: Entidad, entidadNueva: EntidadDto) {
    const datosDiferentes: Partial<EntidadDto> = {}
    const keys = [
      'nombre',
      'sigla',
      'nit',
      'correoElectronico',
      'telefono',
      'direccion',
      'codigoEntidad',
      'logo',
      'organismo',
      'fuente',
      'codigoFuente',
      'codigoOrganismo',
    ]
    keys.forEach((key) => {
      if (entidadActual[key] !== entidadNueva[key]) {
        datosDiferentes[key] = entidadNueva[key]
      }
    })
    return datosDiferentes
  }
}
