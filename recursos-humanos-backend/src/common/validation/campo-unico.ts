import { ValidationOptions, registerDecorator } from 'class-validator'
import { getRepository } from 'typeorm'

export const NOMBRE_USUARIO = 'usuario'

/**
 * Verifica si el campo que está por insertarse es único
 * @param target Clase o entidad a la que pertenece
 * @param incomming Campo entrante que el usuario intenta insertar
 * @param field Campo que debe ser único
 * @returns Si el valor dado no es una cadena, devuelve falso.
 */

export function CampoUnico(
  property: string,
  validationOptions?: ValidationOptions
): PropertyDecorator {
  return function (object: object, propertyName: string): void {
    registerDecorator({
      name: 'campoUnico',
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      constraints: [property],
      validator: {
        async validate(value: any, args: any) {
          const [property] = args.constraints
          const entity = args.object.constructor
          const repository = getRepository(entity)
          const record = await repository.findOne({
            where: { [property]: value },
          })
          return !record
        },
        defaultMessage(args: any) {
          const [property] = args.constraints
          return `${property} debe ser único`
        },
      },
    })
  }
}
