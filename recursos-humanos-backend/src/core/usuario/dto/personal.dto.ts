import { PersonalType } from '../../../common/constants'
import { ApiProperty } from '@nestjs/swagger'
import { IsNotEmpty, IsOptional, IsIn } from '../../../common/validation'
export abstract class PersonalDto {
  @IsOptional()
  @IsNotEmpty()
  profesion?: string

  @ApiProperty({ enum: PersonalType, enumName: 'PersonalType' })
  @IsNotEmpty()
  @IsIn([...Object.values(PersonalType)])
  personalType: PersonalType
}
