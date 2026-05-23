/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/prefer-promise-reject-errors */
/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpStatus, Injectable } from '@nestjs/common';
import { SigningService } from './signing/signing.service';
import { PinoLogger } from 'nestjs-pino/PinoLogger';
import * as path from 'path';
import { ConfigService } from '@nestjs/config';
import * as fs from 'fs';
import * as crypto from 'crypto';
import axios from 'axios';
import * as https from 'https';
import * as yazl from 'yazl';
import { HttpCustomException } from 'src/common/exceptions/http-custom.exception';
import { XmlService } from './xml/xml.service';
import { FileService } from 'src/file/file.service';

@Injectable()
export class SunatService {
  private wsdlUrl: string;
  private username: string;
  private ruc: string;
  private password: string;
  private certPath: string;
  private keyPath: string;

  constructor(
    private readonly logger: PinoLogger,
    private readonly config: ConfigService,
    private readonly signingService: SigningService,
    private readonly xmlService: XmlService,
    private readonly fileService: FileService,
  ) {
    // URLs corregidas para SUNAT
    this.wsdlUrl =
      this.config.get<string>('sunat.wsdlUrl') ||
      'https://e-beta.sunat.gob.pe/ol-ti-itcpfegem-beta/billService';

    // Credenciales exactas del PHP (verificar config)
    this.username = this.config.get<string>('sunat.username') || 'MODDATOS';
    this.password = this.config.get<string>('sunat.password') || 'moddatos';
    this.ruc = this.config.get<string>('sunat.ruc') || '20123456789';

    this.certPath = path.join(process.cwd(), 'src/sunat', 'certs', 'cert.pem');
    this.keyPath = path.join(process.cwd(), 'src/sunat', 'certs', 'key.pem');
  }

  async processCompleteInvoice(): Promise<{
    success: boolean;
    fileName: string;
    cdrPath?: string;
    message: string;
    responseDetails: any;
  }> {
    this.logger.info('🚀 Iniciando proceso completo de facturación');

    const Data = this.xmlService.createSampleInvoiceData();
    const xmlContentName = this.xmlService.createInvoiceXml(Data);

    this.logger.debug('Datos de muestra para la factura', {
      Data,
      xmlContentName,
    });

    const signedXml = await this.signingService.firmarXml(
      xmlContentName.xmlContent,
      this.keyPath,
      this.certPath,
    );

    this.logger.info('✅ XML firmado correctamente', {
      length: signedXml.length,
      hasSignature: signedXml.includes('<Signature'),
    });

    const zipBuffer = await this.fileService.createZipFromDocument(
      Buffer.from(signedXml, 'utf-8'),
      `${xmlContentName.filename}.xml`,
    );

    this.logger.info('✅ ZIP creado en memoria', {
      zipSize: zipBuffer.length,
    });

    const zipFileName = `${xmlContentName.filename}.zip`;
    const zipBase64 = zipBuffer.toString('base64');

    this.logger.info('📤 Preparando envío a SUNAT', {
      zipFileName,
      zipBase64Length: zipBase64.length,
    });

    const soapEnvelope = this.buildSoapEnvelope(zipFileName, zipBase64);

    this.logger.info('🌐 Enviando a SUNAT...');
    const responseXml = await this.sendSoapRequest(soapEnvelope);

    const result = this.processSunatResponse(responseXml, zipFileName);

    this.logger.info('✅ Proceso completo de facturación exitoso', {
      fileName: zipFileName,
      result: result.substring(0, 100),
    });

    const cdrMatch = responseXml.match(
      /<applicationResponse>(.*?)<\/applicationResponse>/,
    );
    const hasCdr = !!cdrMatch;

    return {
      success: true,
      fileName: zipFileName,
      cdrPath: hasCdr ? `cdr/R-${zipFileName}` : undefined,
      message: result,
      responseDetails: {
        hasCdr,
        responseLength: responseXml.length,
      },
    };
  }

  extractPemFromPfx(pfxBuffer: Buffer, password: string): { message: string } {
    this.logger.info('Sunat Service: extractPemFromPfx called');
    return this.signingService.extractPemFromPfx(pfxBuffer, password);
  }

  async testXmlBuilder(): Promise<string> {
    this.logger.info('Probando el nuevo XML Builder con guardado automático');

    const sampleData = this.xmlService.createSampleInvoiceData();
    const result = this.xmlService.createAndSaveInvoiceXml(sampleData);

    this.logger.info('XML generado y guardado exitosamente', {
      length: result.xmlContent.length,
      filePath: result.filePath,
      hasUBLExtensions: result.xmlContent.includes('ext:UBLExtensions'),
      hasInvoiceInfo: result.xmlContent.includes('cbc:ID'),
    });

    return `XML generado y guardado en: ${result.filePath}\n\nContenido:\n${result.xmlContent}`;
  }

  async firmarXmlc(): Promise<string> {
    const xmlPath = path.join(
      process.cwd(),
      'comprobantes',
      '20123456789-01-F001-4.xml',
    );
    const xmlContent = fs.readFileSync(xmlPath, 'utf-8');
    const signedXml = await this.signingService.firmarXml(
      xmlContent,
      this.keyPath,
      this.certPath,
    );
    const outputPath = path.join(
      process.cwd(),
      'comprobantes',
      '20123456789-01-F001-4.xml',
    );
    fs.writeFileSync(outputPath, signedXml, 'utf-8');

    return 'Firmado con éxito';
  }

  async createZipWithXml(
    xmlPath: string,
    zipPath: string,
    fileNameInsideZip: string,
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      try {
        // 1. Leer el XML tal cual (bytes exactos)
        const xmlBuffer = fs.readFileSync(xmlPath);

        // 2. Crear el ZIP con yazl
        const zipFile = new yazl.ZipFile();

        // ✅ importante: desactivar modificaciones extrañas
        zipFile.addBuffer(xmlBuffer, fileNameInsideZip, {
          mtime: new Date(0), // fija tiempo para evitar cambios de hash
          mode: 0o644, // permisos estándar
        });

        // 3. Escribir el archivo ZIP en disco
        const output = fs.createWriteStream(zipPath);
        zipFile.outputStream.pipe(output).on('close', resolve);
        zipFile.end();
      } catch (error) {
        reject(error);
      }
    });
  }

  async sendZip(): Promise<string> {
    const xmlPath = path.join(
      process.cwd(),
      'comprobantes',
      '20123456789-01-F001-4.xml',
    );
    const zipPath = path.join(
      process.cwd(),
      'comprobantes',
      '20123456789-01-F001-4.zip',
    );
    await this.createZipWithXml(xmlPath, zipPath, '20123456789-01-F001-4.xml');
    const fileName = `20123456789-01-F001-4.zip`;
    this.logger.info('Enviando ZIP exacto de PHP con nombre estándar', {
      fileName,
    });
    const zipBuffer = await this.prepareZipFile(fileName);
    const zipBase64 = zipBuffer.toString('base64');
    const soapEnvelope = this.buildSoapEnvelope(fileName, zipBase64);
    const responseXml = await this.sendSoapRequest(soapEnvelope);
    return this.processSunatResponse(responseXml, fileName);
  }

  async prepareZipFile(fileName: string): Promise<Buffer> {
    const zipPath = path.join(process.cwd(), 'comprobantes', fileName);
    if (!fs.existsSync(zipPath)) {
      throw new HttpCustomException(
        HttpStatus.NOT_FOUND,
        `No existe el archivo ZIP: ${zipPath}`,
      );
    }
    const zipBuffer = fs.readFileSync(zipPath);
    this.logger.debug('ZIP procesado', {
      zipPath,
      size: zipBuffer.length,
      bufferHash: crypto
        .createHash('sha256')
        .update(zipBuffer)
        .digest('hex')
        .substring(0, 16),
    });
    return zipBuffer;
  }

  buildSoapEnvelope(fileName: string, zipBase64: string): string {
    const username = `20123456789MODDATOS`;
    return `<?xml version="1.0" encoding="UTF-8"?>
<soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/" 
               xmlns:ser="http://service.sunat.gob.pe" 
               xmlns:wsse="http://docs.oasis-open.org/wss/2004/01/oasis-200401-wss-wssecurity-secext-1.0.xsd">
  <soap:Header>
    <wsse:Security>
      <wsse:UsernameToken>
        <wsse:Username>${username}</wsse:Username>
        <wsse:Password>${this.password}</wsse:Password>
      </wsse:UsernameToken>
    </wsse:Security>
  </soap:Header>
  <soap:Body>
    <ser:sendBill>
      <fileName>${fileName}</fileName>
      <contentFile>${zipBase64}</contentFile>
    </ser:sendBill>
  </soap:Body>
</soap:Envelope>`;
  }

  async sendSoapRequest(soapEnvelope: string): Promise<string> {
    this.logger.debug('SOAP envelope creado', {
      xmlLength: soapEnvelope.length,
      soapEnvelope: soapEnvelope.substring(0, 2000),
    });
    const response = await axios.post(this.wsdlUrl, soapEnvelope, {
      headers: {
        'Content-Type': 'text/xml; charset=utf-8',
        'Content-Length': soapEnvelope.length.toString(),
        'User-Agent': 'NestJS-SUNAT-Client/1.0',
        Accept: 'text/xml, application/soap+xml',
        'Cache-Control': 'no-cache',
        Pragma: 'no-cache',
        SOAPAction: '',
      },
      timeout: 60000,
      httpsAgent: new https.Agent({
        rejectUnauthorized: false,
        secureProtocol: 'TLSv1_2_method',
      }),
      maxRedirects: 0,
      validateStatus: (status) => status < 600,
    });
    this.logger.info('Respuesta recibida de SUNAT', {
      status: response.status,
      contentType: response.headers['content-type'],
      dataLength: response.data.length,
    });
    return response.data;
  }

  processSunatResponse(responseXml: string, fileName: string): string {
    this.logger.debug('XML de respuesta completo', {
      responseXml: responseXml.substring(0, 1000),
    });
    if (
      responseXml.includes('soap:Fault') ||
      responseXml.includes('faultstring')
    ) {
      this.logger.warn('SUNAT devolvió un SOAP Fault', {
        responsePreview: responseXml.substring(0, 500),
      });
      const faultMatch = responseXml.match(/<faultstring>(.*?)<\/faultstring>/);
      const errorMsg = faultMatch
        ? faultMatch[1]
        : 'Error desconocido de SUNAT';
      throw new HttpCustomException(
        HttpStatus.BAD_REQUEST,
        `Error SUNAT: ${errorMsg}`,
      );
    }
    const cdrMatch = responseXml.match(
      /<applicationResponse>(.*?)<\/applicationResponse>/,
    );
    if (cdrMatch) {
      const cdrBase64 = cdrMatch[1];
      const cdrBuffer = Buffer.from(cdrBase64, 'base64');
      const cdrFileName = `R-${fileName}`;
      const cdrPath = path.join(process.cwd(), 'cdr', cdrFileName);
      fs.mkdirSync(path.dirname(cdrPath), { recursive: true });
      fs.writeFileSync(cdrPath, cdrBuffer);
      this.logger.info('CDR recibido y guardado', { cdrPath });
      return `Comprobante enviado exitosamente - CDR: ${cdrPath}`;
    } else {
      this.logger.info('Respuesta exitosa sin CDR', {
        responsePreview: responseXml.substring(0, 300),
      });
      return `Comprobante enviado - Respuesta: ${responseXml}`;
    }
  }
}
