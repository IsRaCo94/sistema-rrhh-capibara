import { Justificacion } from '../../src/application/solicitud-salida/entities/justificacion.entity'
import {
  Status,
  Transaccion,
  USUARIO_SISTEMA,
} from '../../src/common/constants'
import { MigrationInterface, QueryRunner } from 'typeorm'

export class insertJustificaciones1713883693994 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    const items = [
      {
        sigla: 'A',
        nombre: 'ASUETO (P.O.)',
        descripcion: 'Justificación de permiso por asueto.',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'T',
        nombre: 'CITAS MÉDICAS (P.O.)',
        descripcion: 'Justificación de permiso por cita medica.',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'T',
        nombre: 'PERMISO OFICIAL POR HORAS (P.O.)',
        descripcion: 'Justificación de permiso por permiso oficial.',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'T',
        nombre: 'TOLERANCIA (P.O.)',
        descripcion: 'Justificación de permiso por tolerancia.',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'T',
        nombre: 'TRÁMITES CONTRALORÍA (P.O.)',
        descripcion: 'Justificación de permiso por tramites.',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'SGH',
        nombre:
          'ATENCION MÉDICA DEL BENEFICIARIO O FAMILIARES Y PERSONAS A SU CARGO (P.P.S.G.H.)',
        descripcion: 'Justificación de permiso por atención médica.',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'SGH',
        nombre:
          'ASISTENCIA A CURSOS, SEMINARIOS U OTRAS ACTIVIDADES SIMILARES (P.P.S.G.H)',
        descripcion: 'Justificación de permiso por asistencia a cursos',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'SGH',
        nombre:
          'PARTICIPACIÓN ARTÍSTICAS O PERSONAL EN DEPORTIVAS, ACTIVIDADES DE ALCANCE CULTURALES, ACADEMICAS, INTERNACIONAL, NACIONAL, DEPARTAMENTAL O MUNICIPAL (P.P.S.G.H)',
        descripcion: 'Justificación de permiso por participacion artistica',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'SGH',
        nombre: 'ASUNTOS PERSONALES (P.P.S.G.H)',
        descripcion: 'Justificación de permiso por asuntos personales',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'BM',
        nombre: 'BAJA PRENATAL - POSTNATAL (L)',
        descripcion: 'Justificación de permiso por baja prenatal o postnatal',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'BM',
        nombre: 'BAJA MÉDICA (L)',
        descripcion: 'Justificación de permiso por baja médica',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'LI',
        nombre: 'FALLECIMIENTO DE PADRES, CÓNYUGUE, HERMANOS O HIJOS (L)',
        descripcion: 'Justificación de permiso por fallecimiento de familiar',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'LI',
        nombre: 'NACIMIENTO DE HIJOS (L)',
        descripcion: 'Justificación de permiso por nacimiento de hijos',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'BM',
        nombre: 'POR ACCIDENTE O ENFERMEDAD GRAVE (L)',
        descripcion: 'Justificación de permiso por nacimiento de hijos',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'PP',
        nombre: 'ASUNTOS PERSONALES (MÁXIMO 2 DÍAS HÁBILES EN EL AÑO) (L)',
        descripcion: 'Justificación de permiso por asuntos personales',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'LI',
        nombre: 'COMPENSACION (L)',
        descripcion: 'Justificación de permiso por compensacion',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'O',
        nombre: 'OTROS',
        descripcion: 'Justificación de permiso por otros',
        esDescontableRefrigerio: true,
      },
      {
        sigla: 'OM',
        nombre: 'OMISIÓN DE MARCADO',
        descripcion: 'Justificación de permiso por omisión de marcado',
        esDescontableRefrigerio: true,
      },
    ]

    const justificaciones = items.map((item) => {
      return new Justificacion({
        sigla: item.sigla,
        nombre: item.nombre,
        descripcion: item.descripcion,
        esDescontableRefrigerio: item.esDescontableRefrigerio,
        estado: Status.ACTIVE,
        transaccion: Transaccion.SEMILLA,
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(justificaciones)
  }

  // eslint-disable-next-line @typescript-eslint/no-empty-function, @typescript-eslint/no-unused-vars
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
