import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { Rol } from '../../authorization/entity/rol.entity'
import { UsuarioRol } from '../../authorization/entity/usuario-rol.entity'
import { Persona } from '../entity/persona.entity'
import { Usuario } from '../entity/usuario.entity'
import { PersonaDatosAdicionalesDto, PersonaDto } from '../dto/persona.dto'
import {
  TiposAdicionalesAsignacionPuesto,
  Order,
  Roles,
  Status,
  TiposAsignacionPuesto,
  TiposDocumento,
  CodigoParametricas,
  TiposAsignacion,
} from '../../../common/constants'
import {
  FiltrosUsuarioDto,
  FiltrosUsuarioSancionDto,
} from '../dto/filtros-usuario.dto'
import { Injectable } from '@nestjs/common'
import { Brackets, DataSource, EntityManager, In, Repository } from 'typeorm'
import { ActualizarUsuarioDto } from '../dto/actualizar-usuario.dto'
import dayjs from 'dayjs'
import {
  EscalaSalarial,
  Puesto,
  PuestoEventual,
} from '../../../application/estructura-organizacional/entity'
import { CrearUsuarioDto } from '../dto/crear-usuario.dto'
import {
  AsignacionPuesto,
  AsignacionPuestoEventual,
} from '../../../application/estructura-organizacional/entity'
import { AsignacionHorario } from '../../../application/control-asistencia/entity/asignacion-horario.entity'
import { FiltroReporteAsistenciaDto } from '../../../application/reportes/dto/filtro-reportes.dto'
import { BiometricoUsuario } from '../entity/biometrico-usuario.entity'
import { Huella } from '../entity/huella.entity'
import { FiltroReportePersonalDto } from '../../../application/reportes/dto/personal.dto'
import { RolEnum } from 'src/core/authorization/rol.enum'

@Injectable()
export class UsuarioRepository extends Repository<Usuario> {
  constructor(private readonly dataSource: DataSource) {
    super(Usuario, dataSource.createEntityManager())
  }

  async listarEspecifico() {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('persona.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('rol = :rol', { rol: Roles.USUARIO })
      .orderBy('usuario.id', 'ASC')
    return await query.getManyAndCount()
  }

  async obtenerUsuariosPorEstado(estado: string) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id'])
      .where('usuario.estado = :estado', { estado: estado })
      .orderBy('usuario.id', Order.ASC)
    return await query.getMany()
  }

  async listarUsuariosConAsignacionPuestoActivo(
    idsUsuarios?: string[],
    transaccion?: EntityManager
  ) {
    const repository = transaccion
      ? transaccion.getRepository(Usuario)
      : this.dataSource.getRepository(Usuario)
    const query = repository
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoin('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin('usuario.asignacionPuestoEventual', 'asignacionPuestoEventual')
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEventual'
      )
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'unidadOrganizacionalEventual.id',
        'unidadOrganizacionalEventual.nombre',
      ])
      .where('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('persona.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('rol = :rol', { rol: Roles.USUARIO })
      .andWhere(
        '(asignacionPuesto.estado = :estado OR asignacionPuestoEventual.estado = :estado)',
        {
          estado: Status.ACTIVE,
        }
      )
    if (idsUsuarios && idsUsuarios.length > 0) {
      query.andWhere('usuario.id in (:...idsUsuarios)', { idsUsuarios })
    }
    query.orderBy('usuario.id', Order.ASC)
    return await query.getMany()
  }

  async obtenerUsuarios(paginacionQueryDto: FiltrosUsuarioSancionDto) {
    const { limite, saltar, idUnidadOrganizacional, filtro } =
      paginacionQueryDto
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect(
        'usuario.usuarioRol',
        'usuarioRol',
        'usuarioRol.estado=:estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:asignacionPuestoEstado',
        { asignacionPuestoEstado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:asignacionPuestoEventualEstado',
        { asignacionPuestoEventualEstado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
        'asignacionPuesto.id',
        'puesto',
        'puesto.id',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'asignacionPuestoEventual.id',
        'puestoEventual',
        'puestoEventual.id',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'unidadOrganizacionalPE.sigla',
      ])
      .orderBy('persona.nombres', 'ASC')
      .where('usuario.estado = :estado', { estado: Status.ACTIVE })
    if (limite) {
      query.take(limite).skip(saltar)
    }
    if (idUnidadOrganizacional) {
      query
        .andWhere('puesto.idUnidadOrganizacional=:idUnidadOrganizacional', {
          idUnidadOrganizacional,
        })
        .orWhere(
          'puestoEventual.idUnidadOrganizacional=:idUnidadOrganizacional',
          {
            idUnidadOrganizacional,
          }
        )
    }
    if (filtro) {
      const filtroFormateado = filtro.toLowerCase()
      query.andWhere(
        'LOWER(persona.nombres) ILIKE :nombre OR LOWER(persona.primerApellido) ILIKE :nombre OR LOWER(persona.segundoApellido) ILIKE :nombre',
        {
          nombre: `%${filtroFormateado}%`,
        }
      )
      query.orWhere('persona.nroDocumento ilike :filtro', {
        filtro: `${filtro}%`,
      })
    }
    return await query.getManyAndCount()
  }

  async listarUsuariosFuncionarios(
    filtroIdsUsuarios?: string[],
    rolRecursosHumanos?: string
  ) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAP',
        { estadoAP: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estadoAPE',
        { estadoAPE: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoin('puestoEventual.unidadOrganizacional', 'unidadOrganizacionalPE')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.nroDocumento',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.nroItem',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
      ])
      .where('rol.rol = :rol', { rol: Roles.USUARIO })
      .orderBy('persona.nombres', 'ASC')

    if (filtroIdsUsuarios) {
      query.andWhere('usuario.id IN(:...ids)', { ids: filtroIdsUsuarios })
    }
    if (!rolRecursosHumanos || rolRecursosHumanos !== Roles.RECURSOS_HUMANOS) {
      query.andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
    }
    return await query.getManyAndCount()
  }

  async listar(paginacionQueryDto: FiltrosUsuarioDto, idUsuario?: string) {
    const {
      limite,
      saltar,
      filtro,
      rol,
      correo,
      departamento,
      filtroEstado,
      nuevo,
    } = paginacionQueryDto

    const esNuevo = String(nuevo).toLowerCase() === 'true'

    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('persona.fichaPersonal', 'fichaPersonal')
      .leftJoinAndSelect('fichaPersonal.cas', 'cas')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect('usuario.departamento', 'departamento')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual'
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.correoElectronicoInstitucional',
        'usuario.estado',
        'usuario.ciudadaniaDigital',
        'fotografia.nombre',
        'fotografia.nombrePublico',
        'usuarioRol',
        'rol.id',
        'rol.rol',
        'persona.id',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.fechaNacimiento',
        'persona.tipoDocumento',
        'persona.correoElectronicoPersonal',
        'persona.telefono',
        'persona.genero',
        'fichaPersonal.id',
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.nroItem',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.estado',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'departamento.id',
        'departamento.nombre',
        'cas',
      ])
      .where('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('(fotografia.estado IS NULL OR fotografia.estado = :estado)', {
        estado: Status.ACTIVE,
      })
      .andWhere('(fotografia.tipo IS NULL OR fotografia.tipo = :tipo)', {
        tipo: TiposDocumento.FOTOGRAFIA,
      })
      .take(limite)
      .skip(saltar)
      .orderBy('cas.fechaCreacion', Order.ASC, 'NULLS LAST')

    if (esNuevo) {
      query.andWhere('rol.rol IN (:...roles)', {
        roles: [RolEnum.CIUDADANO_DIGITAL],
      })
    } else {
      query.andWhere('rol.rol NOT IN (:...roles)', {
        roles: [RolEnum.CIUDADANO_DIGITAL],
      })
    }
    if (idUsuario) {
      query.andWhere('usuario.id = :idUsuario', {
        idUsuario: idUsuario,
      })
      query.andWhere(
        'asignacionPuesto.estado IN (:...estadoAsignacionPuesto)',
        {
          estadoAsignacionPuesto: [Status.ACTIVE, Status.AUSENTE],
        }
      )
      query.andWhere('asignacionPuestoEventual.estado = :estado', {
        estado: Status.ACTIVE,
      })
    }
    if (rol) {
      query.andWhere('rol.id IN(:...roles)', {
        roles: rol,
      })
    }
    if (filtro) {
      query.andWhere(
        new Brackets((qb) => {
          qb.orWhere('usuario.nombreUsuario ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.nroDocumento ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.nombres ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.primerApellido ilike :filtro', {
            filtro: `%${filtro}%`,
          })
          qb.orWhere('persona.segundoApellido ilike :filtro', {
            filtro: `%${filtro}%`,
          })
        })
      )
    }
    if (correo) {
      query.andWhere(
        '(persona.correoElectronicoPersonal ilike :correo or usuario.correoElectronicoInstitucional ilike :correo)',
        {
          correo: `%${correo}%`,
        }
      )
    }
    if (departamento) {
      query.andWhere('departamento.nombre ilike :departamento', {
        departamento: `%${departamento}%`,
      })
    }
    if (filtroEstado) {
      query.andWhere('usuario.estado IN (:...filtroEstado)', {
        filtroEstado,
      })
    }
    return await query.getManyAndCount()
  }

  async obtenerUsuarioPerfil(idUsuario: string) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado IN (:...estadoAsignacion)',
        { estadoAsignacion: [Status.ACTIVE, Status.AUSENTE] }
      )
      .leftJoinAndSelect('usuario.departamento', 'departamento')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAPE',
        { estadoAPE: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.correoElectronicoInstitucional',
        'usuario.estado',
        'usuario.ciudadaniaDigital',
        'fotografia.nombre',
        'fotografia.nombrePublico',
        'usuarioRol',
        'rol.id',
        'rol.rol',
        'persona.id',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.fechaNacimiento',
        'persona.tipoDocumento',
        'persona.correoElectronicoPersonal',
        'persona.telefono',
        'persona.genero',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.nroItem',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.estado',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'departamento.id',
        'departamento.nombre',
      ])
      .where('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .andWhere('(fotografia.estado IS NULL OR fotografia.estado = :estado)', {
        estado: Status.ACTIVE,
      })
      .andWhere('(fotografia.tipo IS NULL OR fotografia.tipo = :tipo)', {
        tipo: TiposDocumento.FOTOGRAFIA,
      })
      .andWhere('usuario.id = :idUsuario', {
        idUsuario: idUsuario,
      })
    return await query.getOne()
  }

  async listarTodos(paginacionQueryDto: FiltrosUsuarioDto) {
    const { rol } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAP',
        { estadoAP: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAPE',
        { estadoAPE: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect('usuario.departamento', 'departamento')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.correoElectronicoInstitucional',
        'usuario.estado',
        'usuarioRol',
        'fotografia.nombre',
        'fotografia.nombrePublico',
        'rol.id',
        'rol.rol',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.fechaNacimiento',
        'persona.tipoDocumento',
        'persona.correoElectronicoPersonal',
        'persona.telefono',
        'persona.genero',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.nroItem',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'departamento.id',
        'departamento.nombre',
      ])
      .where('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .orderBy('usuario.id', 'ASC')

    if (rol) {
      query.andWhere('rol.id IN(:...roles)', {
        roles: rol,
      })
    }
    return await query.getManyAndCount()
  }
  async listarTodosUsuarioExterno() {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.ciudadaniaDigital',
        'usuario.estado',

        'persona.id',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.correoElectronicoPersonal',
        'persona.nroDocumento',
        'persona.fechaNacimiento',
        'persona.telefono',
        'persona.genero',
        'persona.estado',

        'asignacionPuesto.id',
        'asignacionPuesto.idPuesto',
        'asignacionPuesto.idUsuario',
        'asignacionPuesto.estado',
      ])
    return await query.getMany()
  }

  /*async listarTodosUsuariosExternov2() {
    const dPesonas = await this.dataSource.manager.find(Persona, {
      select: {
        id: true,
        nombres: true,
        primerApellido: true,
        segundoApellido: true,
        tipoDocumento: true,
        nroDocumento: true,
        fechaNacimiento: true,
        telefono: true,
        genero: true,
        usuarios: {
          id: true,
          nombreUsuario: true,
          contrasena: true,
          ciudadaniaDigital: true,
          correoElectronicoInstitucional: true,
          asignacionPuesto: {
            id: true,
            tipoAsignacion: true,
            nroItem: true,
            idPuesto: true,
            idUsuario: true,
          },
        },
      },
      relations: {
        usuarios: {
          asignacionPuesto: true,
        },
      },
      order: {
        id: 'ASC',
      },
    })
    return dPesonas
  }*/

  async recuperar() {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .getMany()
  }

  async buscarUsuario(usuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('usuario.nombreUsuario like LOWER(:usuario)', {
        usuario: usuario.toLowerCase(),
      })
      .getOne()
  }

  async buscarUsuarioPorNombreUsuario(usuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .where({ nombreUsuario: usuario })
      .getOne()
  }

  async buscarPorId(id: string, transaction?: EntityManager) {
    return await (
      transaction?.getRepository(Usuario) ??
      this.dataSource.getRepository(Usuario)
    )
      .createQueryBuilder('usuario')
      .where({ id: id })
      .getOne()
  }

  async buscarUsuarioPorId(idUsuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'fotografia.nombre',
        'fotografia.nombrePublico',
        'usuario.nombreUsuario',
      ])
      .where('usuario.id = :idUsuario', { idUsuario })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async buscarUsuarioRolPorId(id: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAP',
        { estadoAP: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAPE',
        { estadoAPE: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEv'
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.contrasena',
        'usuario.estado',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'fotografia.nombre',
        'fotografia.nombrePublico',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.tipoDocumento',
        'persona.correoElectronicoPersonal',
        'persona.telefono',
        'persona.genero',
        'persona.nroDocumento',
        'persona.fechaNacimiento',
        'usuarioRol',
        'rol',
        'unidadOrganizacionalEv.nombre',
        'unidadOrganizacional.nombre',
      ])
      .where({ id })

      .andWhere('(fotografia.estado IS NULL OR fotografia.estado = :estado)', {
        estado: Status.ACTIVE,
      })
      .getOne()
  }

  async obtenerUsuariosSinPuesto() {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
      ])
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('asignacionPuesto.idUsuario')
          .from(AsignacionPuesto, 'asignacionPuesto')
          .innerJoin(Puesto, 'puesto', 'puesto.id = asignacionPuesto.idPuesto')
          .where('asignacionPuesto.estado = :estado')
          .andWhere('puesto.estado = :estado')
          .getQuery()
        return 'usuario.id NOT IN ' + subQuery
      })
      .andWhere((qb) => {
        const subQuery = qb
          .subQuery()
          .select('asignacionPuestoEventual.idUsuario')
          .from(AsignacionPuestoEventual, 'asignacionPuestoEventual')
          .innerJoin(
            PuestoEventual,
            'puestoEventual',
            'puestoEventual.id = asignacionPuestoEventual.idPuestoEventual'
          )
          .where('asignacionPuestoEventual.estado = :estado')
          .andWhere('puestoEventual.estado = :estado')
          .getQuery()
        return 'usuario.id NOT IN ' + subQuery
      })
      .andWhere('persona.estado = :estado')
      .andWhere('usuario.estado = :estado')
      .orderBy('persona.nombres', 'ASC')
      .setParameter('estado', Status.ACTIVE)
      .getMany()
  }

  async buscarUsuarioPorCI(persona: PersonaDto) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('persona.nroDocumento = :ci', { ci: persona.nroDocumento })
      .getOne()
  }

  async buscarUsuarioPorNroDocumento(nroDocumento: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .where('persona.nroDocumento = :ci', { ci: nroDocumento })
      .getOne()
  }

  async buscarUsuarioPorCorreo(correo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .where('usuario.correoElectronicoInstitucional = :correo', { correo })
      .getOne()
  }

  async crear(
    usuarioDto: CrearUsuarioDto,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const { id: idPersona } = await transaction.getRepository(Persona).save(
      new Persona({
        nombres: usuarioDto?.persona?.nombres,
        primerApellido: usuarioDto?.persona?.primerApellido,
        segundoApellido: usuarioDto?.persona?.segundoApellido,
        nroDocumento: usuarioDto?.persona?.nroDocumento,
        fechaNacimiento: usuarioDto?.persona?.fechaNacimiento,
        tipoDocumento: usuarioDto.persona.tipoDocumento,
        usuarioCreacion: usuarioAuditoria,
        genero: usuarioDto?.persona?.genero,
        telefono: usuarioDto?.persona?.telefono,
        correoElectronicoPersonal:
          usuarioDto?.persona?.correoElectronicoPersonal,
      })
    )

    return await transaction.getRepository(Usuario).save(
      new Usuario({
        idPersona: idPersona,
        usuarioRol: [],
        nombreUsuario:
          usuarioDto.nombreUsuario || usuarioDto?.persona?.nroDocumento,
        estado: usuarioDto?.estado ?? Status.CREATE,
        correoElectronicoInstitucional:
          usuarioDto?.correoElectronicoInstitucional || undefined,
        idDepartamento: usuarioDto?.idDepartamento,
        contrasena: usuarioDto?.contrasena,
        ciudadaniaDigital: usuarioDto?.ciudadaniaDigital ?? false,
        usuarioCreacion: usuarioAuditoria,
      })
    )
  }

  async buscarUsuarioPorCorreoPersonal(correo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where('persona.correoElectronicoPersonal = :correo', { correo })
      .getOne()
  }

  async crearRoles(
    idUsuario: string,
    roles: string[],
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const usuarioRoles: QueryDeepPartialEntity<UsuarioRol>[] = roles.map(
      (idRol) => {
        const rol = new Rol()
        rol.id = idRol

        const usuarioRol = new UsuarioRol()
        usuarioRol.rol = rol
        usuarioRol.usuarioCreacion = usuarioAuditoria
        usuarioRol.idUsuario = Number(idUsuario)
        return usuarioRol
      }
    )

    await transaction
      .createQueryBuilder()
      .insert()
      .into(UsuarioRol)
      .values(usuarioRoles)
      .execute()
  }

  async actualizar(
    idUsuario: string,
    usuarioDto: Partial<ActualizarUsuarioDto>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Usuario)
      : this.dataSource.getRepository(Usuario)

    const datosActualizar: QueryDeepPartialEntity<Usuario> = new Usuario({
      estado: usuarioDto.estado || undefined,
      correoElectronicoInstitucional:
        usuarioDto.correoElectronicoInstitucional || undefined,
      contrasena: usuarioDto.contrasena || undefined,
      intentos: usuarioDto.intentos || undefined,
      fechaBloqueo: usuarioDto.fechaBloqueo
        ? dayjs(usuarioDto.fechaBloqueo).toDate()
        : undefined,
      codigoDesbloqueo: usuarioDto.codigoDesbloqueo,
      usuarioModificacion: usuarioAuditoria,
    })
    return await repo.update(idUsuario, datosActualizar)
  }

  async actualizarContadorBloqueos(idUsuario: string, intento: number) {
    return await this.dataSource
      .createQueryBuilder()
      .update(Usuario)
      .set({
        intentos: intento,
      })
      .where({ id: idUsuario })
      .execute()
  }

  async actualizarDatosBloqueo(
    idUsuario: string,
    codigo: string,
    fechaBloqueo: Date
  ) {
    const datosActualizar: QueryDeepPartialEntity<Usuario> = new Usuario({
      codigoDesbloqueo: codigo,
      fechaBloqueo: fechaBloqueo,
    })
    return await this.dataSource
      .createQueryBuilder()
      .update(Usuario)
      .set(datosActualizar)
      .where({ id: idUsuario })
      .execute()
  }

  async actualizarDatosRecuperacion(idUsuario: string, codigo: string) {
    const datosActualizar: QueryDeepPartialEntity<Usuario> = new Usuario({
      codigoRecuperacion: codigo,
    })
    return await this.dataSource
      .createQueryBuilder()
      .update(Usuario)
      .set(datosActualizar)
      .where({ id: idUsuario })
      .execute()
  }

  async actualizarDatosActivacion(
    idUsuario: string,
    codigo: string,
    usuarioAuditoria: string,
    transaction: EntityManager
  ) {
    const datosActualizar: QueryDeepPartialEntity<Usuario> = new Usuario({
      codigoActivacion: codigo,
      usuarioModificacion: usuarioAuditoria,
    })
    return await transaction
      .createQueryBuilder()
      .update(Usuario)
      .set(datosActualizar)
      .where({ id: idUsuario })
      .execute()
  }

  async actualizarDatosTransaccion(idUsuario: string, codigo: string) {
    return await this.dataSource
      .createQueryBuilder()
      .update(Usuario)
      .set({
        codigoTransaccion: codigo,
      })
      .where({ id: idUsuario })
      .execute()
  }

  async buscarPorCodigoDesbloqueo(codigo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id', 'usuario.estado', 'usuario.fechaBloqueo'])
      .where('usuario.codigoDesbloqueo = :codigo', { codigo })
      .getOne()
  }

  async buscarPorCodigoRecuperacion(codigo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id', 'usuario.estado', 'usuario.fechaBloqueo'])
      .where('usuario.codigoRecuperacion = :codigo', { codigo })
      .getOne()
  }

  async buscarPorCodigoTransaccion(codigo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id', 'usuario.estado', 'usuario.fechaBloqueo'])
      .where('usuario.codigoTransaccion = :codigo', { codigo })
      .getOne()
  }

  async buscarPorCodigoActivacion(codigo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select(['usuario.id', 'usuario.estado', 'usuario.fechaBloqueo'])
      .where('usuario.codigoActivacion = :codigo', { codigo })
      .getOne()
  }

  async actualizarDatosPersona(persona: PersonaDatosAdicionalesDto) {
    const { nroDocumento, ...datosAdicionales } = persona
    const datosActualizar: QueryDeepPartialEntity<Persona> = new Persona({
      ...datosAdicionales,
    })
    return await this.dataSource
      .createQueryBuilder()
      .update(Persona)
      .set(datosActualizar)
      .where('nroDocumento = :nroDocumento', {
        nroDocumento,
      })
      .execute()
  }

  async actualizarUsuario(
    id: string,
    usuario: Partial<Usuario>,
    usuarioAuditoria: string,
    transaction?: EntityManager
  ) {
    const repo = transaction
      ? transaction.getRepository(Usuario)
      : this.dataSource.getRepository(Usuario)

    const datosActualizar: QueryDeepPartialEntity<Usuario> = new Usuario({
      ...usuario,
      usuarioModificacion: usuarioAuditoria,
    })
    return await repo
      .createQueryBuilder()
      .update(Usuario)
      .set(datosActualizar)
      .where({ id: id })
      .execute()
  }

  async runTransaction<T>(op: (entityManager: EntityManager) => Promise<T>) {
    return this.dataSource.manager.transaction<T>(op)
  }

  async listarEscalaSalarialConsultor() {
    return await this.dataSource
      .getRepository(EscalaSalarial)
      .createQueryBuilder('escalaSalarial')
      .select(['escalaSalarial.id', 'escalaSalarial.sueldo_haber_mensual'])
      .where('escalaSalarial.tipo = :tipo', { tipo: 'CONSULTORIA' })
      .getMany()
  }

  async buscarUsuarioPersonaPorId(idUsuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .innerJoinAndSelect('usuario.persona', 'persona')
      .select([
        'usuario.nombreUsuario',
        'usuario.estado',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where(`usuario.id = :idUsuario`, { idUsuario })
      .getOne()
  }

  async listarUsuariosOrganismo(idOrganismo: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select('usuario.id')
      .where('unidadOrganizacional.id =:idOrganismo', { idOrganismo })
      .getMany()
  }

  async listarIdTodosUsuarios() {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .select('usuario.id')
      .getMany()
  }

  async listarUsuariosAsistencia(
    filtroQueryDto: FiltroReporteAsistenciaDto,
    idUsuario: string | null,
    idsUsuarios?: string[]
  ) {
    const { fechaDesde, fechaHasta, usuarios, tipoSolicitudSalida } =
      filtroQueryDto
    const repuesta = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.asistencia', 'asistencia')
      .innerJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.escalaSalarial', 'escalaSalarial')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual'
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect('puestoEventual.escalaSalarial', 'escalaSalarialPE')
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect(
        'usuario.usuarioSolicitudSalida',
        'usuarioSolicitudSalida'
      )
      .leftJoinAndSelect(
        'usuarioSolicitudSalida.solicitudesSalida',
        'solicitudesSalida'
      )
      .leftJoinAndSelect('solicitudesSalida.permiso', 'permiso')
      .leftJoinAndSelect(
        'solicitudesSalida.detallesSolicitudSalida',
        'detalleSolicitudSalida'
      )
      .leftJoinAndSelect(
        'solicitudesSalida.detallesCompensacion',
        'detallesCompensacion'
      )
      .select([
        'asistencia',
        'horario.nombre',
        'horario.id',
        'periodos',
        'asistencia.dia',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',

        'usuarioSolicitudSalida',
        'solicitudesSalida.id',
        'solicitudesSalida.horaMarcadoOmision',
        'solicitudesSalida.cite',
        'solicitudesSalida.fechaFin',
        'solicitudesSalida.fechaInicio',

        'detalleSolicitudSalida.id',
        'detalleSolicitudSalida.minutosDeAtraso',
        'detalleSolicitudSalida.fechaSolicitudSalida',
        'detalleSolicitudSalida.horaInicio',
        'detalleSolicitudSalida.horaFin',
        'detalleSolicitudSalida.horaInicioMarcado',
        'detalleSolicitudSalida.horaFinMarcado',

        'permiso.nombre',
        'permiso.esOmision',
        'detallesCompensacion.id',
        'detallesCompensacion.minutosDeAtraso',
        'detallesCompensacion.fechaCompensacion',
        'detallesCompensacion.horaInicio',
        'detallesCompensacion.horaFin',
        'detallesCompensacion.horaInicioMarcado',
        'detallesCompensacion.horaFinMarcado',

        'asignacionesHorarios.id',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuesto.tipoAsignacion',
        'escalaSalarial.id',
        'escalaSalarial.cargo',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',

        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'escalaSalarialPE.id',
        'escalaSalarialPE.cargo',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
      ])
      .orderBy('persona.nombres', Order.ASC)
      .addOrderBy('asistencia.fecha', Order.DESC)
      .addOrderBy('periodos.id', Order.ASC)
      .addOrderBy('asistencia.id', Order.DESC)
      .where('asistencia.fecha BETWEEN :fechaDesde AND :fechaHasta', {
        fechaDesde,
        fechaHasta,
      })
      .andWhere('usuario.estado = :estadoUsuario', {
        estadoUsuario: Status.ACTIVE,
      })
    if (idUsuario) {
      repuesta.andWhere('usuario.id = :idUsuario', { idUsuario })
    }
    if (idsUsuarios) {
      repuesta.andWhere('usuario.id IN (:...idsUsuarios)', { idsUsuarios })
    }

    if (usuarios && !usuarios.includes('-1')) {
      repuesta.andWhere('usuario.id IN (:...usuarios)', { usuarios })
    }
    if (tipoSolicitudSalida) {
      repuesta.andWhere(
        'asistencia.solicitudesSalida ::jsonb @> :tipoSolicitud',
        {
          tipoSolicitud: JSON.stringify([
            { tipoSolicitud: tipoSolicitudSalida },
          ]),
        }
      )
    }
    /*
    if (observaciones) {
      repuesta.andWhere(
        new Brackets((qb) => {
          qb.where(
            'asistencia.observacionSalidaPrimerPeriodo IN (...:observaciones)',
            {
              observaciones,
            }
          )
            .orWhere(
              'asistencia.observacionSalidaSegundoPeriodo IN (...:observaciones)',
              {
                observaciones,
              }
            )
            .orWhere('asistencia.entradaPrimerPeriodo IN (...:observaciones)', {
              observaciones,
            })
            .orWhere('asistencia.salidaPrimerPeriodo IN (...:observaciones)', {
              observaciones,
            })
            .orWhere(
              'asistencia.entradaSegundoPeriodo IN (...:observaciones)',
              {
                observaciones,
              }
            )
            .orWhere(
              'asistencia.entradaSegundoPeriodo IN (...:observaciones)',
              {
                observaciones,
              }
            )
        })
      )
    }
    */
    return await repuesta.getMany()
  }

  async obtenerUsuariosPorRol(rol: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuarioRol.rol', 'rol')
      .select([
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
      ])
      .where('rol = :rol', { rol })
      .andWhere('usuarioRol.estado = :estado', { estado: Status.ACTIVE })
      .getMany()
  }

  async obtenerUsuariosConPuestoReporte(
    fechaInicio: string,
    fechaFin: string,
    idsUnidadOrganizacional?: string[]
  ) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .innerJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        `(asignacionPuesto.fechaFin IS NULL) 
        OR (
          (asignacionPuesto.fechaFin >= :fechaInicio AND asignacionPuesto.fechaFin <= :fechaFin)
          OR (asignacionPuesto.fechaFin > :fechaFin)
        )`,
        { fechaInicio: fechaInicio, fechaFin: fechaFin }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin('usuario.persona', 'persona')
      .select([
        'usuario.id',
        'usuario.estado',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'asignacionPuesto.fechaFin',
        'unidadOrganizacional.id',
      ])
      .where('unidadOrganizacional.estado = :estadoUsuario', {
        estadoUsuario: Status.ACTIVE,
      })

    if (
      idsUnidadOrganizacional &&
      idsUnidadOrganizacional.length > 0 &&
      !idsUnidadOrganizacional.includes('-1')
    ) {
      query.andWhere(
        'unidadOrganizacional.id in (:...idsUnidadOrganizacional)',
        {
          idsUnidadOrganizacional: idsUnidadOrganizacional,
        }
      )
    }
    return await query.orderBy('persona.nombres', 'ASC').getMany()
  }

  async obtenerUsuariosConPuestoEventualReporte(
    fechaInicio: string,
    fechaFin: string,
    idsUnidadOrganizacional?: string[]
  ) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .innerJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        `(asignacionPuestoEventual.fechaFin IS NULL) OR 
        (
          (asignacionPuestoEventual.fechaFin >= :fechaInicio AND asignacionPuestoEventual.fechaFin <= :fechaFin)
         OR (asignacionPuestoEventual.fechaFin > :fechaFin))`,
        { fechaInicio: fechaInicio, fechaFin: fechaFin }
      )
      .leftJoin('asignacionPuestoEventual.puestoEventual', 'puestoEventual')
      .leftJoin(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEventual'
      )
      .leftJoin('usuario.persona', 'persona')
      .select([
        'usuario.id',
        'usuario.estado',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.estado',
        'unidadOrganizacionalEventual.id',
      ])
      .where('unidadOrganizacionalEventual.estado = :estadoUsuario', {
        estadoUsuario: Status.ACTIVE,
      })
      .andWhere('asignacionPuestoEventual.estado = :estado', {
        estado: Status.ACTIVE,
      })
    if (
      idsUnidadOrganizacional &&
      idsUnidadOrganizacional.length > 0 &&
      !idsUnidadOrganizacional.includes('-1')
    ) {
      query.andWhere(
        'unidadOrganizacionalEventual.id in (:...idsUnidadOrganizacional)',
        { idsUnidadOrganizacional: idsUnidadOrganizacional }
      )
    }
    return await query.orderBy('persona.nombres', 'ASC').getMany()
  }

  async listarUsuariosParaAsignarHorarios(
    idUsuarios: string[],
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    const query = repository
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado = :estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEventual'
      )
      .leftJoinAndSelect('usuario.persona', 'persona')
      .where((qb) => {
        const subQuery = qb
          .subQuery()
          .select('asignacionesHorarios.idUsuarios')
          .from(AsignacionHorario, 'asignacionesHorarios')
          .where('asignacionesHorarios.estado = :estado')
          .getQuery()
        return 'usuario.id NOT IN ' + subQuery
      })
    if (idUsuarios?.length) {
      query.andWhere('usuario.id not in (:...idUsuarios)', { idUsuarios })
    }
    query
      .select([
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'puesto.id',
        'puesto.estado',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.estado',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacional.sigla',
        'unidadOrganizacionalEventual.id',
        'unidadOrganizacionalEventual.nombre',
        'unidadOrganizacionalEventual.sigla',
      ])
      .setParameters({
        estado: Status.ACTIVE,
        tipoPuesto: TiposAsignacionPuesto.CONSULTORIA,
      })
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere(
        '(puesto.estado = :estado or puestoEventual.estado = :estado)',
        {
          estado: Status.ACTIVE,
        }
      )
      .orderBy('persona.nombres', Order.ASC)
    return await query.getMany()
  }

  async obtenerUsuarioParaFichaPersonal(idUsuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoin('usuario.persona', 'persona')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado IN (:...estadoAsignacion)',
        { estadoAsignacion: [Status.ACTIVE, Status.AUSENTE] }
      )
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estado',
        { estado: Status.ACTIVE }
      )
      .leftJoin(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual',
        'puestoEventual.tipoPuesto = :tipoPuesto',
        { tipoPuesto: TiposAsignacionPuesto.CONSULTORIA }
      )
      .leftJoin('persona.fichaPersonal', 'fichaPersonal')
      .select([
        'usuario.id',
        'persona.id',
        'fichaPersonal.id',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.estado',
        'asignacionPuesto.nroItem',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.tipoPuesto',
      ])
      .where('usuario.id = :idUsuario', { idUsuario })
      .getOne()
  }

  async obtenerPuestoUsuario(idUsuario: string) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado IN (:...estadoAsigancionPuesto)',
        { estadoAsigancionPuesto: [Status.ACTIVE, Status.AUSENTE] }
      )
      .leftJoin(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado =:estado',
        { estado: Status.ACTIVE }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .select([
        'usuario.id',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.nroItem',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuestoEventual.id',
        'puestoEventual.id',
        'puestoEventual.tipoPuesto',
      ])
      .where('usuario.id = :idUsuario', { idUsuario })
      .getOne()
  }

  async obtenerUsuariosDeUnidadOrganizacional(
    idsUnidadOrganizacional: string[]
  ) {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estado',
        { estado: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEventual'
      )
      .select(['usuario.id'])
      .where('unidadOrganizacional.id IN (:...idsUnidadOrganizacional)', {
        idsUnidadOrganizacional,
      })
      .orWhere(
        'unidadOrganizacionalEventual.id IN (:...idsUnidadOrganizacional)',
        {
          idsUnidadOrganizacional,
        }
      )
      .getMany()
  }

  async obtenerUsuariosConPuestoItem() {
    return await this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .innerJoin(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAP AND asignacionPuesto.asignacion != :asignacion',
        {
          estadoAP: Status.ACTIVE,
          asignacion: TiposAdicionalesAsignacionPuesto.INTERINATO,
        }
      )
      .leftJoin('asignacionPuesto.puesto', 'puesto')
      .leftJoin('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoin('usuario.persona', 'persona', 'persona.estado =:estadoP', {
        estadoP: Status.ACTIVE,
      })
      .select([
        'usuario.id',
        'persona.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',
        'puesto',
        'asignacionPuesto.id',
        'asignacionPuesto.tipoAsignacion',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
      ])
      .where('usuario.estado = :estadoU', { estadoU: Status.ACTIVE })
      .orderBy('persona.nombres', 'ASC')
      .getMany()
  }

  async obtenerDatosUsuarios(
    paginacionQueryDto: FiltroReportePersonalDto,
    tipoDeFuncionario?: string,
    idsUnidadesOrganizacionales?: string[]
  ) {
    const { genero } = paginacionQueryDto
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.usuarioRol', 'usuarioRol')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('usuario.fotografia', 'fotografia')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAsignacion',
        { estadoAsignacion: Status.ACTIVE }
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'unidadOrganizacional.padre',
        'unidadOrganizacionalPadre'
      )
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAsignacionEventual',
        { estadoAsignacionEventual: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .leftJoinAndSelect(
        'unidadOrganizacionalPE.padre',
        'unidadOrganizacionalPadrePE'
      )
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.correoElectronicoInstitucional',
        'fotografia.nombre',
        'fotografia.nombrePublico',
        'persona.id',
        'persona.nroDocumento',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.fechaNacimiento',
        'persona.correoElectronicoPersonal',
        'persona.telefono',
        'persona.genero',
        'asignacionPuesto.id',
        'asignacionPuesto.estado',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
        'unidadOrganizacionalPadre.id',
        'unidadOrganizacionalPadre.nombre',
        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.estado',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
        'unidadOrganizacionalPadrePE.id',
        'unidadOrganizacionalPadrePE.nombre',
      ])
      .where('usuario.estado = :estado', { estado: Status.ACTIVE })
    if (genero !== CodigoParametricas.TODOS) {
      query.andWhere('persona.genero = :genero', { genero })
    }
    if (tipoDeFuncionario && tipoDeFuncionario !== CodigoParametricas.TODOS) {
      query.andWhere(
        '(puestoEventual.tipoPuesto=:tipoDeFuncionario or asignacionPuesto.tipoAsignacion=:tipoDeFuncionario)',
        { tipoDeFuncionario }
      )
    }
    if (idsUnidadesOrganizacionales && idsUnidadesOrganizacionales.length) {
      query.andWhere(
        '(unidadOrganizacional.id in (:...idsUnidadesOrganizacionales) or unidadOrganizacionalPE.id in (:...idsUnidadesOrganizacionales))',
        {
          idsUnidadesOrganizacionales,
        }
      )
    }
    query.orderBy('persona.primerApellido', Order.ASC)
    return await query.getMany()
  }

  async biometricoUsuario(data: BiometricoUsuario[], tx: EntityManager) {
    return await tx.save(BiometricoUsuario, data)
  }

  async eliminarBiometricoUsuario(
    idBiometrico: string,
    transaction?: EntityManager
  ) {
    const repository = transaction ?? this.dataSource
    return await repository
      .createQueryBuilder()
      .delete()
      .from(BiometricoUsuario)
      .where('idBiometrico = :idBiometrico', {
        idBiometrico,
      })
      .execute()
  }

  async huella(data: Huella, tx: EntityManager) {
    return await tx.save(Huella, data)
  }

  async getUsuarioSinRegistroBiometrico(tx: EntityManager) {
    const lUsuarios = await tx
      .createQueryBuilder(Usuario, 'usuario')
      .leftJoin('usuario.biometricos', 'biometrico')
      .select(['usuario.id'])
      .where('biometrico.id is null')
      .getMany()
    return lUsuarios
  }

  async getHuellasUsuarios(transactionManager: EntityManager) {
    const usuariosHuella = await transactionManager.find(Huella, {
      select: {
        idUsuario: true,
        huellaImagen: true,
        huellaPlantilla: true,
        usuario: {
          id: true,
          nombreUsuario: true,
        },
      },
      relations: {
        usuario: true,
      },
      where: {
        estado: Status.ACTIVE,
      },
    })
    return usuariosHuella
  }

  async obtenerHuellasPorUsuario(idUsuario: string, tx: EntityManager) {
    return await tx.find(Huella, {
      select: {
        idUsuario: true,
        huellaImagen: true,
        huellaPlantilla: true,
        usuario: {
          id: true,
          nombreUsuario: true,
        },
      },
      relations: {
        usuario: true,
      },
      where: {
        idUsuario,
        estado: Status.ACTIVE,
      },
    })
  }

  async borrarUsuarioBiometrico(
    idUsuarioBiometrico: string,
    idBiometrico: string,
    idUsuario: string,
    tx: EntityManager
  ) {
    await tx.update(
      BiometricoUsuario,
      { idUsuario: idUsuarioBiometrico, idBiometrico },
      {
        estado: Status.INACTIVE,
        usuarioCreacion: idUsuario,
        fechaModificacion: new Date(),
      }
    )
  }

  async updateEstadoHuellaTabla(
    idUsuario: string,
    estado: string,
    idUsuarioAuditoria: string,
    tx: EntityManager
  ) {
    await tx.update(
      Huella,
      { idUsuario, estado: Status.ACTIVE },
      {
        estado,
        usuarioModificacion: idUsuarioAuditoria,
        fechaModificacion: new Date(),
      }
    )
  }

  async buscarUsuarioPorIdParaBiometrico(id: string) {
    return await this.dataSource.manager.findOne(Usuario, {
      select: { id: true, nombreUsuario: true, estado: true },
      where: { id },
    })
  }

  async obtenerUsuarioBiometrico(idUsuario: string, tx: EntityManager) {
    return await tx.find(BiometricoUsuario, {
      select: { id: true, idBiometrico: true, biometrico: { id: true } },
      where: {
        idUsuario,
        estado: Status.ACTIVE,
        biometrico: { estado: Status.ACTIVE },
      },
    })
  }

  async updateEstadoUsuarioBiometrico(
    lIdBiometricoEliminar: string[],
    idUsuario: string,
    idUsuarioAuditoria: string,
    tx: EntityManager
  ) {
    await tx.update(
      BiometricoUsuario,
      {
        idBiometrico: In(lIdBiometricoEliminar),
        idUsuario,
        estado: Status.ACTIVE,
      },
      {
        estado: Status.INACTIVE,
        usuarioModificacion: idUsuarioAuditoria,
        fechaModificacion: new Date(),
      }
    )
  }

  async listarUsuariosAsistenciaReporte(
    filtroQueryDto: FiltroReporteAsistenciaDto,
    nombreTipoFuncionario: string,
    idsUsuarios?: string[]
  ) {
    const { fechaDesde, fechaHasta, usuarios } = filtroQueryDto
    const repuesta = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.asistencia', 'asistencia')
      .innerJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect('asistencia.horario', 'horario')
      .leftJoinAndSelect('horario.periodos', 'periodos')
      .leftJoinAndSelect('usuario.asignacionesHorarios', 'asignacionesHorarios')
      .leftJoinAndSelect('usuario.asignacionPuesto', 'asignacionPuesto')
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual'
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalPE'
      )
      .select([
        'asistencia',
        'horario.nombre',
        'horario.id',
        'periodos',
        'asistencia.dia',
        'usuario.id',
        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',

        'asignacionesHorarios.id',
        'asignacionPuesto.id',
        'puesto.id',
        'puesto.nombre',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.estado',
        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',

        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.estado',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',
        'unidadOrganizacionalPE.id',
        'unidadOrganizacionalPE.nombre',
      ])
      .orderBy('persona.nombres', Order.ASC)
      .addOrderBy('asistencia.fecha', Order.DESC)
      .addOrderBy('periodos.id', Order.ASC)
      .addOrderBy('asistencia.id', Order.DESC)
      .where('asistencia.fecha BETWEEN :fechaDesde AND :fechaHasta', {
        fechaDesde,
        fechaHasta,
      })
      .andWhere('usuario.estado IN (:...estadoUsuario)', {
        estadoUsuario: [Status.ACTIVE, Status.INACTIVE],
      })
      .andWhere(
        '(asignacionPuesto.estado IN (:...estadoAsigancionPuesto) OR asignacionPuestoEventual.estado = :estadoAsigancionPuestoEventual)',
        {
          estadoAsigancionPuesto: [
            Status.ACTIVE,
            Status.AUSENTE,
            Status.INACTIVE,
          ],
          estadoAsigancionPuestoEventual: Status.ACTIVE,
        }
      )
    if (idsUsuarios) {
      repuesta.andWhere('usuario.id IN (:...idsUsuarios)', { idsUsuarios })
    }
    if (usuarios && !usuarios.includes('-1')) {
      repuesta.andWhere('usuario.id IN (:...usuarios)', { usuarios })
    } else {
      repuesta.andWhere('usuario.estado IN (:...estado)', {
        estado: [Status.ACTIVE, Status.INACTIVE],
      })
    }
    if (nombreTipoFuncionario !== TiposAsignacion.TODOS.toString()) {
      if (nombreTipoFuncionario === TiposAsignacion.ITEM.toString()) {
        repuesta.andWhere('asignacionPuesto.tipoAsignacion = :asignacion', {
          asignacion: TiposAsignacion.ITEM,
        })
      }
      if (nombreTipoFuncionario === TiposAsignacion.CONSULTORIA.toString()) {
        repuesta.andWhere('puestoEventual.tipoPuesto = :tipoPuesto', {
          tipoPuesto: TiposAsignacion.CONSULTORIA,
        })
      }
    }

    return await repuesta.getMany()
  }

  async buscarPorIdPersonaYIdUsuario(
    IdUsuario: string,
    idPersona: string,
    transaction?: EntityManager
  ) {
    return await (
      transaction?.getRepository(Usuario) ??
      this.dataSource.getRepository(Usuario)
    )
      .createQueryBuilder('usuario')
      .where('usuario.idPersona = :idPersona', { idPersona })
      .where('usuario.id = :id', { IdUsuario })
      .andWhere('usuario.estado =: estado', { estado: Status.ACTIVE })
      .getOne()
  }

  async obtenerUsuarioAsignacionPuesto(idUsuario: string) {
    const query = this.dataSource
      .getRepository(Usuario)
      .createQueryBuilder('usuario')
      .leftJoinAndSelect('usuario.persona', 'persona')
      .leftJoinAndSelect(
        'usuario.asignacionPuesto',
        'asignacionPuesto',
        'asignacionPuesto.estado=:estadoAP',
        { estadoAP: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'usuario.asignacionPuestoEventual',
        'asignacionPuestoEventual',
        'asignacionPuestoEventual.estado=:estadoAPE',
        { estadoAPE: Status.ACTIVE }
      )
      .leftJoinAndSelect(
        'asignacionPuestoEventual.puestoEventual',
        'puestoEventual'
      )
      .leftJoinAndSelect(
        'puestoEventual.unidadOrganizacional',
        'unidadOrganizacionalEv'
      )
      .leftJoinAndSelect('asignacionPuesto.puesto', 'puesto')
      .leftJoinAndSelect('puesto.unidadOrganizacional', 'unidadOrganizacional')
      .select([
        'usuario.id',
        'usuario.nombreUsuario',
        'usuario.idPersona',

        'persona.nombres',
        'persona.primerApellido',
        'persona.segundoApellido',
        'persona.nroDocumento',

        'asignacionPuesto.idPuesto',
        'asignacionPuesto.tipoAsignacion',
        'asignacionPuesto.fechaCreacion',
        'asignacionPuesto.fechaModificacion',
        'asignacionPuesto.nroItem',
        'asignacionPuesto.estado',
        'puesto.id',
        'puesto.nombre',

        'asignacionPuestoEventual.id',
        'asignacionPuestoEventual.fechaCreacion',
        'asignacionPuestoEventual.fechaModificacion',
        'puestoEventual.id',
        'puestoEventual.nombre',
        'puestoEventual.tipoPuesto',

        'unidadOrganizacionalEv.id',
        'unidadOrganizacionalEv.nombre',

        'unidadOrganizacional.id',
        'unidadOrganizacional.nombre',
      ])
      .where('usuario.id = :id', { id: idUsuario })
    return await query.getOne()
  }

  async ObtnerUsuariosSinFichaDeAsistenciaEnUnaFecha(
    fecha: string,
    transaction?: EntityManager,
    idsUsuarios?: string[]
  ) {
    const repository =
      transaction?.getRepository(Usuario) ??
      this.dataSource.getRepository(Usuario)
    const query = repository
      .createQueryBuilder('usuario')
      .leftJoin(
        'usuario.asistencia',
        'asistencia',
        'asistencia.fecha =  :fecha',
        { fecha }
      )
      .leftJoin('usuario.persona', 'persona')
      .leftJoin('persona.fichaPersonal', 'fichaPersonal')
      .leftJoin('fichaPersonal.datosLaborales', 'datosLaborales')
      .select(['usuario.id', 'usuario.nombreUsuario'])
      .where('asistencia.id IS NULL')
      .andWhere('usuario.estado = :estado', { estado: Status.ACTIVE })
      .andWhere(
        '(datosLaborales.fechaDesvinculacion >= :fecha  or datosLaborales.fechaDesvinculacion is null)',
        {
          fecha: fecha,
        }
      )
    if (idsUsuarios && idsUsuarios.length > 0) {
      query.andWhere('usuario.id in (:...idsUsuarios)', { idsUsuarios })
    }
    return await query.getMany()
  }
}
