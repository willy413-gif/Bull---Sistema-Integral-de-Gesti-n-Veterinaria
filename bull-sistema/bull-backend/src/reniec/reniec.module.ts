import { Module } from '@nestjs/common';
import { HttpModule } from '@nestjs/axios';
import { ReniecService } from './reniec.service';
import { ReniecController } from './reniec.controller';

@Module({
  imports: [HttpModule],
  providers: [ReniecService],
  controllers: [ReniecController],
  exports: [ReniecService],
})
export class ReniecModule {}
