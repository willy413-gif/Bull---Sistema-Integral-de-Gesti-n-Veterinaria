import { Injectable } from '@nestjs/common';
import { Stock } from './entity/stock.entity';
import { InjectRepository } from '@nestjs/typeorm/dist/common/typeorm.decorators';
import { RedisService } from '@/cache/redis.service';
import { Repository } from 'typeorm/repository/Repository';

@Injectable()
export class StokProductoService {
  constructor(
    @InjectRepository(Stock, 'write')
    private readonly repo_es: Repository<Stock>,
    @InjectRepository(Stock, 'read')
    private readonly repo_le: Repository<Stock>,
    private readonly redisService: RedisService,
  ) {}
}
