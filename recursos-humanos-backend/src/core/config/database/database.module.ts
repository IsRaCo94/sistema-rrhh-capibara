import { PrintSQL } from '../../logger/tools'
import { Module } from '@nestjs/common'
import { TypeOrmModule } from '@nestjs/typeorm'
import { ConfigModule, ConfigService } from '@nestjs/config'
import * as glob from 'glob'
import * as path from 'path'

// Cargar todas las entidades al inicio
const entityFiles = glob.sync(__dirname + '/../../../**/*.entity{.ts,.js}')
const allEntities: any[] = []
entityFiles.forEach((file) => {
  const module = require(path.resolve(file))
  Object.keys(module).forEach((key) => {
    if (typeof module[key] === 'function') {
      allEntities.push(module[key])
    }
  })
})

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        type: 'postgres',
        host: configService.get('DB_HOST'),
        port: configService.get('DB_PORT'),
        username: configService.get('DB_USERNAME'),
        password: configService.get('DB_PASSWORD'),
        database: configService.get('DB_DATABASE'),
        entities: allEntities,
        keepConnectionAlive: true,
        synchronize: false,
        ...(configService.get('DB_USE_SSL') === 'true'
          ? {
              ssl: {
                rejectUnauthorized:
                  configService.get('DB_VERIFY_SSL') === 'true',
              },
            }
          : {}),
      }),
    }),
  ],
})
export class DataBaseModule {}
