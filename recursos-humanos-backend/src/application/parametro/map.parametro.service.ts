import { items } from 'database/datos/parametros/parametros.data'

const parametros = [...items] as const

type GroupType = (typeof parametros)[number]['grupo']
type ParamType = (typeof parametros)[number]
type CodeType<T extends GroupType> = {
  readonly [K in ParamType as K['grupo'] extends T
    ? K['codigo']
    : never]: K['codigo']
}

export class MapParametroService {
  static grupoDe<T extends GroupType>(grupo: T): CodeType<T> {
    const groupType = items.filter((item) => item.grupo === grupo)
    const ob = groupType.map((parametro) => {
      return { [parametro.codigo]: parametro.codigo }
    })
    return Object.assign({}, ...ob)
  }
}
