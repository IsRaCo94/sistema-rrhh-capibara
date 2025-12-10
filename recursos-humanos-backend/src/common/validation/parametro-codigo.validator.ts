import {
  ValidationOptions,
  ValidatorConstraint,
  ValidatorConstraintInterface,
  registerDecorator,
} from 'class-validator'
import { ParametroRepository } from '../../application/parametro/parametro.repository'
import { ValidationMessageEnum } from './i18n/es.enum'
import { Inject, Injectable } from '@nestjs/common'

@ValidatorConstraint({ async: true })
@Injectable()
export class IsValueInParameterByGroupRule
  implements ValidatorConstraintInterface
{
  constructor(
    @Inject(ParametroRepository)
    private readonly parametorRepository: ParametroRepository
  ) {}
  async validate(value: string): Promise<boolean> {
    try {
      const parametro = await this.parametorRepository.buscarCodigo(value)
      return parametro ? true : false
    } catch (error) {
      return false
    }
  }

  defaultMessage() {
    return ValidationMessageEnum.CODIGO_PARAMETRO
  }
}

export function EstaCodigoEnParametros(validationOptions?: ValidationOptions) {
  return function (object: any, propertyName: string) {
    registerDecorator({
      target: object.constructor,
      propertyName: propertyName,
      options: validationOptions,
      validator: IsValueInParameterByGroupRule,
      async: true,
    })
  }
}
