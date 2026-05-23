import { Module } from '@nestjs/common';
import { XmlService } from './xml.service';
import { InvoiceBuilder } from './Builders/invoice.builder';
import { FileService } from 'src/file/file.service';

@Module({
  providers: [XmlService, InvoiceBuilder, FileService],
  exports: [XmlService],
})
export class XmlModule {}
