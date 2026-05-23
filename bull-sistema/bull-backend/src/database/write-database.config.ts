/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { DatabaseBaseConfig } from './database-base.config';

export class WriteDatabaseConfig extends DatabaseBaseConfig {
  static getConfig(configService: ConfigService): TypeOrmModuleOptions {
    return {
      ...DatabaseBaseConfig.getBaseConfig(configService),
      host: configService.get('DB_HOST'),
      port: parseInt(configService.get('DB_PORT') || '3306'),
      username: configService.get('DB_USERNAME_ESCRITURA'),
      password: configService.get('DB_PASSWORD_ESCRITURA'),
      database: configService.get('DB_DATABASE'),
      synchronize: false,
      extra: DatabaseBaseConfig.getWritePoolConfig(), // Pool optimizado para escritura
    } as TypeOrmModuleOptions;
  }
}
