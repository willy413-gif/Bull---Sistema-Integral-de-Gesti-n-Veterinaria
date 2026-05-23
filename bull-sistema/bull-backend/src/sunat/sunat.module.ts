/* eslint-disable @typescript-eslint/no-unused-vars */
import { Module } from '@nestjs/common';
import { SunatService } from './sunat.service';
import { SunatController } from './sunat.controller';
import { SigningService } from './signing/signing.service';
import { FileService } from '../file/file.service';
import { XmlService } from './xml/xml.service';
import { XmlModule } from './xml/xml.module';

@Module({
  imports: [XmlModule],
  providers: [SunatService, SigningService, FileService],
  controllers: [SunatController],
})
export class SunatModule {}
