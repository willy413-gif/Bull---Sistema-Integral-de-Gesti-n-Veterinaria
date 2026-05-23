/* eslint-disable @typescript-eslint/require-await */
/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PinoLogger } from 'nestjs-pino';
import { extractPkcs12, Pkcs12Object } from '@gaam/pkcs12';
import * as path from 'path';
import * as fs from 'fs';
import { HttpCustomException } from '../../common/exceptions/http-custom.exception';
import { SignedXml } from 'xml-crypto';
import { DOMParser, XMLSerializer } from '@xmldom/xmldom';
import { FileService } from '@/file/file.service';

interface PemCertificates {
  publicCertPem: string;
  privateKeyPem: string;
}

@Injectable()
export class SigningService {
  constructor(
    private readonly config: ConfigService,
    private readonly logger: PinoLogger,
    private readonly fileService: FileService,
  ) {}

  extractPemFromPfx(pfxBuffer: Buffer, password: string): { message: string } {
    this.logger.info('Iniciando extracción de certificados PFX');

    this.validateInput(pfxBuffer, password);
    const certificates = this.parsePfxBuffer(pfxBuffer, password);
    this.saveCertAndKey(certificates.publicCertPem, certificates.privateKeyPem);

    this.logger.info('Certificado procesado exitosamente');
    return { message: 'Certificado instalado correctamente' };
  }

  private validateInput(pfxBuffer: Buffer, password: string): void {
    if (!pfxBuffer || pfxBuffer.length === 0) {
      throw new HttpCustomException(
        HttpStatus.BAD_REQUEST,
        'Buffer PFX vacío o inválido',
      );
    }

    if (!password || password.trim().length === 0) {
      throw new HttpCustomException(
        HttpStatus.BAD_REQUEST,
        'Contraseña requerida para el archivo PFX',
      );
    }

    this.logger.debug('Validación de entrada exitosa');
  }

  private parsePfxBuffer(pfxBuffer: Buffer, password: string): PemCertificates {
    this.logger.debug(`Tamaño del archivo PFX: ${pfxBuffer.length} bytes`);

    // Convert buffer to base64 as required by @gaam/pkcs12
    const base64 = pfxBuffer.toString('base64');

    // Extract certificate
    const certificate = extractPkcs12({
      base64,
      password,
      object: Pkcs12Object.Certificate,
    });

    // Extract private key
    const privateKey = extractPkcs12({
      base64,
      password,
      object: Pkcs12Object.PrivateKey,
    });

    if (!certificate || !certificate.pem) {
      throw new HttpCustomException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'No se pudo extraer el certificado del archivo PFX. Verifique la contraseña.',
      );
    }

    if (!privateKey || !privateKey.pem) {
      throw new HttpCustomException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'No se pudo extraer la clave privada del archivo PFX. Verifique la contraseña.',
      );
    }

    this.logger.info('Certificados extraídos exitosamente', {
      certificateLength: certificate.pem.length,
      privateKeyLength: privateKey.pem.length,
    });

    return {
      publicCertPem: certificate.pem,
      privateKeyPem: privateKey.pem,
    };
  }

  private saveCertAndKey(publicCertPem: string, privateKeyPem: string): void {
    const folderName =
      this.config.get<string>('sunat.pathCert') || 'src/sunat/certs';
    const certDir = path.join(process.cwd(), folderName);
    this.fileService.saveFile(certDir, 'cert.pem', publicCertPem, 'utf8');
    this.fileService.saveFile(certDir, 'key.pem', privateKeyPem, 'utf8');
    this.logger.info(`Certificados guardados en: ${certDir}`);
  }

  async firmarXml(
    xmlContent: string,
    privateKeyPath: string,
    certPath: string,
  ): Promise<string> {
    this.logger.info('Iniciando proceso de firma XML digital', {
      privateKeyPath,
      certPath,
      xmlLength: xmlContent.length,
    });

    // Leer clave privada y certificado
    this.logger.debug('Leyendo archivos de certificado y clave privada');
    const privateKey = fs.readFileSync(privateKeyPath, 'utf8');
    const certificadoCompleto = fs.readFileSync(certPath, 'utf8');
    const cert = certificadoCompleto
      .replace('-----BEGIN CERTIFICATE-----', '')
      .replace('-----END CERTIFICATE-----', '')
      .replace(/\r?\n|\r/g, '');

    this.logger.debug('Archivos de certificado leídos correctamente', {
      privateKeyLength: privateKey.length,
      certLength: cert.length,
    });

    // Parsear XML
    this.logger.debug('Parseando documento XML');
    const doc = new DOMParser().parseFromString(xmlContent, 'text/xml');

    // Verificar que exista UBLExtensions
    const extNodes = doc.getElementsByTagName('ext:UBLExtensions');
    if (!extNodes || extNodes.length === 0) {
      this.logger.error('No se encontró ext:UBLExtensions en el XML');
      throw new HttpCustomException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'No se encontró ext:UBLExtensions en el XML. El documento debe ser un UBL válido.',
      );
    }

    // Buscar ExtensionContent (donde va la firma)
    const extContentNodes = doc.getElementsByTagName('ext:ExtensionContent');
    if (!extContentNodes || extContentNodes.length === 0) {
      this.logger.error('No se encontró ext:ExtensionContent en el XML');
      throw new HttpCustomException(
        HttpStatus.UNPROCESSABLE_ENTITY,
        'No se encontró ext:ExtensionContent en el XML. El documento UBL no tiene la estructura correcta para firma digital.',
      );
    }
    const extContent = extContentNodes[0];

    this.logger.debug('Elementos XML encontrados correctamente', {
      ublExtensionsCount: extNodes.length,
      extensionContentCount: extContentNodes.length,
    });

    // Crear objeto SignedXml con configuración SUNAT
    this.logger.debug('Configurando objeto SignedXml');
    const sig = new SignedXml();

    // Configurar algoritmo de firma (RSA-SHA256 requerido por SUNAT)
    sig.signatureAlgorithm =
      'http://www.w3.org/2001/04/xmldsig-more#rsa-sha256';

    // Configurar algoritmo de canonicalización
    sig.canonicalizationAlgorithm = 'http://www.w3.org/2001/10/xml-exc-c14n#';

    // Agregar referencia usando la API correcta v6.x
    sig.addReference({
      xpath: "//*[local-name(.)='Invoice']",
      transforms: [
        'http://www.w3.org/2000/09/xmldsig#enveloped-signature',
        'http://www.w3.org/2001/10/xml-exc-c14n#',
      ],
      digestAlgorithm: 'http://www.w3.org/2001/04/xmlenc#sha256',
      uri: '', // URI vacío requerido por SUNAT
      isEmptyUri: true,
    });

    this.logger.debug('Referencia XML configurada con URI vacío para SUNAT');

    // Configurar clave privada y certificado
    sig.privateKey = privateKey;
    sig.publicCert = certificadoCompleto;

    // Configurar información del certificado X509 (formato estándar)
    sig.getKeyInfoContent = () => {
      return `<X509Data><X509Certificate>${cert}</X509Certificate></X509Data>`;
    };

    this.logger.debug('Clave privada y certificado configurados');

    // Computar la firma de manera estándar (SIN modificaciones posteriores)
    this.logger.info('Computando firma digital XML');
    sig.computeSignature(xmlContent);

    // Obtener la firma tal como la genera xml-crypto
    let signatureXml = sig.getSignatureXml();

    // Agregar ID al elemento Signature para referencia
    signatureXml = signatureXml.replace(
      '<Signature xmlns="http://www.w3.org/2000/09/xmldsig#">',
      '<Signature xmlns="http://www.w3.org/2000/09/xmldsig#" Id="WILL-SIGN">',
    );

    this.logger.debug('Firma XML generada correctamente', {
      signatureLength: signatureXml.length,
      hasSignature: signatureXml.includes('<Signature'),
      hasKeyInfo: signatureXml.includes('<KeyInfo'),
      hasX509Certificate: signatureXml.includes('<X509Certificate'),
    });

    // Insertar la firma directamente sin modificaciones
    extContent.appendChild(
      new DOMParser().parseFromString(signatureXml, 'text/xml').documentElement,
    );

    // Serializar el XML resultante
    const signedXml = new XMLSerializer().serializeToString(doc);

    this.logger.info('XML firmado exitosamente', {
      finalXmlLength: signedXml.length,
      hasSignedInfo: signedXml.includes('<SignedInfo'),
      hasSignatureValue: signedXml.includes('<SignatureValue'),
    });

    return signedXml;
  }
}
