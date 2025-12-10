import { Injectable } from '@nestjs/common'
import { DataSource, EntityManager } from 'typeorm'
import { CrearFeriadoDto, FiltroFeriadosDto } from '../dto/feriados.dto'
import { Feriados } from '../entity/feriados.entity'
import { QueryDeepPartialEntity } from 'typeorm/query-builder/QueryPartialEntity'
import { ActualizarFeriadoDto } from '../dto/feriados.dto'
import { Order } from '../../../common/constants'
@Injectable()
export class FeriadosRepository {
  constructor(private dataSource: DataSource) {}

  async listar(filtroFeriadosDto: FiltroFeriadosDto) {
    const {
      limite,
      saltar,
      idDepartamento,
      anio,
      filtroTipo,
      filtroFechaFeriado,
      filtroFechaFeriadoObject,
      filtroNombre,
    } = filtroFeriadosDto
    const query = this.dataSource
      .getRepository(Feriados)
      .createQueryBuilder('feriado')
      .leftJoinAndSelect('feriado.departamento', 'departamento')
      .select([
        'feriado.id',
        'feriado.nombre',
        'feriado.dia',
        'feriado.mes',
        'feriado.anio',
        'feriado.diaFeriado',
        'feriado.esFeriadoNacional',
        'departamento.id',
        'departamento.nombre',
      ])
    if (idDepartamento) {
      query.andWhere('departamento.id = :idDepartamento', {
        idDepartamento: idDepartamento,
      })
    }
    if (filtroTipo) {
      query.andWhere('feriado.esFeriadoNacional = :filtroTipo', {
        filtroTipo: filtroTipo,
      })
    }
    if (filtroNombre) {
      query.andWhere('feriado.nombre ilike :filtroNombre', {
        filtroNombre: `%${filtroNombre}%`,
      })
    }
    if (filtroFechaFeriado && filtroFechaFeriadoObject) {
      query.andWhere(
        'feriado.dia = :dia AND feriado.mes = :mes AND feriado.anio = :anio',
        {
          dia: filtroFechaFeriadoObject.dia,
          mes: filtroFechaFeriadoObject.mes,
          anio: filtroFechaFeriadoObject.anio,
        }
      )
    }
    if (anio) {
      query.andWhere('feriado.anio = :anio', {
        anio: anio,
      })
    }
    query.orderBy('feriado.anio', Order.DESC)
    query.take(limite)
    query.skip(saltar)

    return await query.getManyAndCount()
  }

  async verificarFecha(dia: number, mes: number, transaccion?: EntityManager) {
    const repository = transaccion ?? this.dataSource
    const query = repository
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .where('feriados.dia::integer = :dia AND feriados.mes::integer = :mes', {
        dia,
        mes,
      })
    return await query.getOne()
  }

  async verificarFeriadoPorFecha(fechaFeriado: string) {
    const regexFecha = /^\d{4}-\d{2}-\d{2}$/
    if (!regexFecha.test(fechaFeriado)) {
      return false
    }

    const [anio, mes, dia] = fechaFeriado.split('-')

    const repository = this.dataSource
    const query = repository
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .where(
        'feriados.diaFeriado = :dia AND feriados.mes = :mes AND feriados.anio = :anio',
        {
          dia,
          mes,
          anio,
        }
      )

    const resultado = await query.getOne()
    return resultado !== null
  }

  async buscarPorId(id: string) {
    return await this.dataSource
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .where({ id: id })
      .getOne()
  }

  async crear(feriadoDto: CrearFeriadoDto, usuarioAuditoria: string) {
    const { nombre, dia, mes, esFeriadoNacional, idDepartamento, anio } =
      feriadoDto
    const feriado = new Feriados()
    feriado.nombre = nombre
    feriado.dia = dia
    feriado.mes = mes
    feriado.anio = anio
    feriado.esFeriadoNacional = esFeriadoNacional
    feriado.idDepartamento = idDepartamento ? idDepartamento : null
    feriado.usuarioCreacion = usuarioAuditoria
    feriado.diaFeriado = feriadoDto.diaferiado
    return await this.dataSource.getRepository(Feriados).save(feriado)
  }

  async actualizar(
    id: string,
    feriadoDto: ActualizarFeriadoDto,
    usuarioAuditoria: string
  ) {
    const datosActualizar: QueryDeepPartialEntity<Feriados> = new Feriados({
      nombre: feriadoDto.nombre,
      dia: feriadoDto.dia,
      mes: feriadoDto.mes,
      esFeriadoNacional: feriadoDto.esFeriadoNacional,
      idDepartamento: feriadoDto.idDepartamento,
      usuarioModificacion: usuarioAuditoria,
      diaFeriado: feriadoDto.diaferiado,
    })

    return await this.dataSource
      .getRepository(Feriados)
      .update(id, datosActualizar)
  }

  async eliminar(id: string) {
    return await this.dataSource.getRepository(Feriados).delete(id)
  }

  async buscarFechaPorDiaMesAnio(dia: number, mes: number, anio: number) {
    const query = this.dataSource
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .where(
        'feriados.dia_feriado::integer = :dia AND feriados.mes::integer = :mes AND feriados.anio::integer= :anio',
        {
          dia,
          mes,
          anio,
        }
      )
    return await query.getOne()
  }

  async obtenerFeriadosPorDepartamento(idDepartamento: string) {
    const repository = this.dataSource
    const query = repository
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .where(
        '(feriados.idDepartamento=:idDepartamento or feriados.idDepartamento is null)',
        {
          idDepartamento,
        }
      )
      .select('feriados')
    return await query.getManyAndCount()
  }

  async obtenerFeriadoPorMes(mes: number, anio: number) {
    const query = this.dataSource
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .select(['feriados.dia', 'feriados.idDepartamento'])
      .where('feriados.mes::integer = :mes AND feriados.anio::integer= :anio', {
        mes,
        anio,
      })
    return await query.getMany()
  }

  async obtenerFeriadoPorAnio(anio: number, transaction?: EntityManager) {
    const repository = transaction ?? this.dataSource
    const query = repository
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .select([
        'feriados.nombre',
        'feriados.dia',
        'feriados.mes',
        'feriados.anio',
        'feriados.idDepartamento',
      ])
      .where('feriados.anio::integer= :anio', {
        anio,
      })
    return await query.getMany()
  }

  async obtenerFeriadosDepartamentoPorRango(
    idDepartamento: string,
    mesPrimario: number,
    mesSecundario: number,
    transaccion?: EntityManager
  ) {
    const mesInicial = mesPrimario > 2 ? mesPrimario - 1 : mesPrimario
    const mesFinal = mesSecundario + 2
    const repository = transaccion ?? this.dataSource
    const query = repository
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .select('feriados')
      .where(
        '(feriados.idDepartamento=:idDepartamento or feriados.idDepartamento is null)',
        {
          idDepartamento,
        }
      )
      .andWhere('feriados.mes::integer BETWEEN :mesInicial AND :mesFinal', {
        mesInicial,
        mesFinal,
      })

    return await query.getMany()
  }

  async obtenerFeriadosRangoFechas(fechaInicio: string, fechaFinal: string) {
    const query = this.dataSource
      .getRepository(Feriados)
      .createQueryBuilder('feriados')
      .where('feriados.es_feriado_nacional = :esFeriado', { esFeriado: true })
      .andWhere(
        "TO_DATE(feriados.anio || '-' || feriados.mes || '-' || feriados.dia, 'YYYY-MM-DD') BETWEEN :fechaInicio AND :fechaFinal",
        {
          fechaInicio,
          fechaFinal,
        }
      )
      .select([
        'feriados.id',
        'feriados.nombre',
        'feriados.dia',
        'feriados.mes',
        'feriados.anio',
      ])

    return await query.getMany()
  }
}
