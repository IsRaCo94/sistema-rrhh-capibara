import { MigrationInterface, QueryRunner } from 'typeorm'
import { Parametro } from '../../src/application/parametro/entity'
import { USUARIO_SISTEMA } from '../../src/common/constants'
import {
  GrupoParam,
  ParamColorRegional,
} from 'src/common/constants/parametro.enum'

export class insertsParametros1617820337609 implements MigrationInterface {
  public async up(queryRunner: QueryRunner): Promise<void> {
    // TIPO DOCUMENTO
    const items = [
      {
        codigo: 'TD-CI',
        nombre: 'Cédula de identidad',
        grupo: 'TD',
        descripcion: 'Cédula de Identidad',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TD-CIE',
        nombre: 'Cédula de identidad de extranjero',
        grupo: 'TD',
        descripcion: 'Cédula de identidad de extranjero',
        _transaccion: 'SEEDS',
      },
      // APPS
      {
        codigo: 'TAPP-B',
        nombre: 'Backend',
        grupo: 'TAPP',
        descripcion: 'Backend',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TAPP-F',
        nombre: 'Frontend',
        grupo: 'TAPP',
        descripcion: 'Frontend',
        _transaccion: 'SEEDS',
      },
      // ACCIONES
      // FRONTEND
      {
        codigo: 'TACCF-R',
        nombre: 'read',
        grupo: 'TACCF',
        descripcion: 'READ',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCF-U',
        nombre: 'update',
        grupo: 'TACCF',
        descripcion: 'UPDATE',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCF-C',
        nombre: 'create',
        grupo: 'TACCF',
        descripcion: 'CREATE',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCF-D',
        nombre: 'delete',
        grupo: 'TACCF',
        descripcion: 'DELETE',
        _transaccion: 'SEEDS',
      },
      // BACKEND
      {
        codigo: 'TACCB-G',
        nombre: 'GET',
        grupo: 'TACCB',
        descripcion: 'GET',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCB-U',
        nombre: 'UPDATE',
        grupo: 'TACCB',
        descripcion: 'UPDATE',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCF-P',
        nombre: 'PATCH',
        grupo: 'TACC',
        descripcion: 'PATCH',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCB-C',
        nombre: 'POST',
        grupo: 'TACCB',
        descripcion: 'POST',
        _transaccion: 'SEEDS',
      },
      {
        codigo: 'TACCB-D',
        nombre: 'DELETE',
        grupo: 'TACCB',
        descripcion: 'DELETE',
        _transaccion: 'SEEDS',
      },
      // COLOR_REGIONAL
      {
        codigo: ParamColorRegional.COLOR_0,
        nombre: 'Color 0',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_1,
        nombre: 'Color 1',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_2,
        nombre: 'Color 2',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_3,
        nombre: 'Color 3',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_4,
        nombre: 'Color 4',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_5,
        nombre: 'Color 5',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_6,
        nombre: 'Color 6',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_7,
        nombre: 'Color 7',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_8,
        nombre: 'Color 8',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_9,
        nombre: 'Color 9',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_10,
        nombre: 'Color 10',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_11,
        nombre: 'Color 11',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_12,
        nombre: 'Color 12',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_13,
        nombre: 'Color 13',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_14,
        nombre: 'Color 14',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_15,
        nombre: 'Color 15',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_16,
        nombre: 'Color 16',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_17,
        nombre: 'Color 17',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_18,
        nombre: 'Color 18',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
      {
        codigo: ParamColorRegional.COLOR_19,
        nombre: 'Color 19',
        grupo: GrupoParam.COLOR_REGIONAL,
        descripcion: '-',
        _transaccion: 'SEEDS',
      },
    ]
    const parametros = items.map((item) => {
      return new Parametro({
        codigo: item.codigo,
        nombre: item.nombre,
        grupo: item.grupo,
        descripcion: item.descripcion,
        estado: 'ACTIVO',
        transaccion: 'SEEDS',
        usuarioCreacion: USUARIO_SISTEMA,
      })
    })
    await queryRunner.manager.save(parametros)
  }

  /* eslint-disable */
  public async down(queryRunner: QueryRunner): Promise<void> {}
}
