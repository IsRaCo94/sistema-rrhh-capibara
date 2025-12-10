import { IsString } from 'class-validator'

export class Base64Dto {
  @IsString()
  base64: string
}
