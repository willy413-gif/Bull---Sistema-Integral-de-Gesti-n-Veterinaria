/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Body,
  Controller,
  Get,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { SunatService } from './sunat.service';
import { FileInterceptor } from '@nestjs/platform-express';

@Controller('sunat')
export class SunatController {
  constructor(private readonly sunatService: SunatService) {}

  @Post('extract-pem')
  @UseInterceptors(FileInterceptor('pfxFile'))
  extractPemFromPfx(
    @UploadedFile() pfxFile: Express.Multer.File,
    @Body('password') password: string,
  ): { message: string } {
    return this.sunatService.extractPemFromPfx(pfxFile.buffer, password);
  }

  @Post('send-invoice')
  async sendInvoice(): Promise<{ message: string }> {
    const result = await this.sunatService.sendZip();
    return { message: result };
  }

  @Post('sign-xml')
  async signXml(): Promise<{ signedXml: string }> {
    const signedXml = await this.sunatService.firmarXmlc();
    return { signedXml };
  }

  @Get('test-xml-builder')
  async testXmlBuilder(): Promise<{ xml: string }> {
    const xml = await this.sunatService.testXmlBuilder();
    return { xml };
  }

  @Post('process-complete-invoice')
  async processCompleteInvoice(): Promise<{
    success: boolean;
    fileName: string;
    cdrPath?: string;
    message: string;
    responseDetails: any;
  }> {
    return await this.sunatService.processCompleteInvoice();
  }
}
