import { Module } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './entity/user.entity';
import { RedisModule } from '@/cache/redis.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([User], 'read'),
    TypeOrmModule.forFeature([User], 'write'),
    RedisModule,
  ],
  providers: [UserService],
  controllers: [UserController],
  exports: [UserService],
})
export class UserModule {}
