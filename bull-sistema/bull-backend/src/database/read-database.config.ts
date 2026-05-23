/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { DatabaseBaseConfig } from './database-base.config';

export class ReadDatabaseConfig extends DatabaseBaseConfig {
  static getConfig(configService: ConfigService): TypeOrmModuleOptions {
    return {
      ...DatabaseBaseConfig.getBaseConfig(configService),
      host: configService.get('DB_HOST'),
      port: parseInt(configService.get('DB_PORT') || '3306'),
      username: configService.get('DB_USERNAME_LECTURA'),
      password: configService.get('DB_PASSWORD_LECTURA'),
      database: configService.get('DB_DATABASE'),
      synchronize: false,
      extra: DatabaseBaseConfig.getReadPoolConfig(),
    } as TypeOrmModuleOptions;
  }
}
