import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';

@Module({
  imports: [
    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (cfg: ConfigService) => ({
        type: 'postgres',
        host: cfg.get<string>('db.host'),
        port: cfg.get<number>('db.port'),
        username: cfg.get<string>('db.user'),
        password: cfg.get<string>('db.pass'),
        database: cfg.get<string>('db.name'),
        autoLoadEntities: true,
        // Importante: el esquema lo crea el SQL (db_schema_v3.sql).
        // Evitamos que TypeORM intente "crear" enums/columnas por su cuenta.
        synchronize: false,
        logging: cfg.get<string>('NODE_ENV') !== 'production',
      }),
    }),
  ],
})
export class DatabaseModule {}
