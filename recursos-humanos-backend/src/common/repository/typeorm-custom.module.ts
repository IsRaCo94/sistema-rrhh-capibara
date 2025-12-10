import { DynamicModule, Provider, Type } from '@nestjs/common'
import { getDataSourceToken } from '@nestjs/typeorm'
import { DataSource } from 'typeorm'
import { TYPEORM_CUSTOM_REPOSITORY } from '../decorators/tyeorm-repository.decorator'

export class TypeOrmRepoModule {
  public static forCustomRepository<T extends Type>(
    repositories: T[]
  ): DynamicModule {
    const providers: Provider[] = []

    for (const repository of repositories) {
      const entity = Reflect.getMetadata(TYPEORM_CUSTOM_REPOSITORY, repository)
      if (entity) {
        providers.push({
          inject: [getDataSourceToken()],
          provide: repository,
          useFactory: (dataSource: DataSource): typeof repository => {
            const baseRepository = dataSource.getRepository<any>(entity)
            return new repository(
              baseRepository.target,
              baseRepository.manager,
              baseRepository.queryRunner
            )
          },
        })
      }
    }

    return {
      exports: providers,
      module: TypeOrmRepoModule,
      providers,
    }
  }
}
