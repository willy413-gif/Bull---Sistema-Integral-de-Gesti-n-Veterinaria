/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/await-thenable */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
import { Injectable, HttpException, HttpStatus } from '@nestjs/common';
import { PinoLogger } from 'nestjs-pino';
import * as fs from 'fs';
import * as path from 'path';
import * as yazl from 'yazl';
import axios from 'axios';
import { ConfigService } from '@nestjs/config/dist/config.service';

@Injectable()
export class FileService {
  constructor(
    private configService: ConfigService,
    private readonly logger: PinoLogger,
  ) {}

  ensureDirectoryExists(dirPath: string): void {
    if (!fs.existsSync(dirPath)) {
      fs.mkdirSync(dirPath, { recursive: true });
      this.logger.info(`Directorio creado: ${dirPath}`);
    } else {
      this.logger.debug(`Directorio ya existe: ${dirPath}`);
    }
  }

  saveFile(
    folderPath: string,
    fileName: string,
    fileContent: string | Buffer,
    encoding: BufferEncoding = 'utf8',
  ): void {
    this.ensureDirectoryExists(folderPath);
    const filePath = path.join(folderPath, fileName);
    fs.writeFileSync(filePath, fileContent, { encoding });
    this.logger.info(`Archivo guardado: ${filePath}`);
  }

  async createZipFromDocument(
    file: Buffer,
    fileNameInsideZip: string,
  ): Promise<Buffer> {
    if (!file || file.length === 0) {
      throw new Error('El buffer del archivo está vacío o es inválido');
    }

    return new Promise((resolve, reject) => {
      const zipFile = new yazl.ZipFile();
      const piece: Buffer[] = [];

      zipFile.outputStream.on('data', (chunk: Buffer) => {
        piece.push(chunk);
      });

      zipFile.outputStream.on('end', () => {
        const zipBuffer = Buffer.concat(piece);
        this.logger.debug(
          `ZIP creado en memoria: ${fileNameInsideZip} (${zipBuffer.length} bytes)`,
        );
        resolve(zipBuffer);
      });

      zipFile.outputStream.on('error', (error) => {
        this.logger.error(`Error al crear ZIP: ${fileNameInsideZip}`, error);
        reject(new Error(`Error al crear ZIP: ${error.message}`));
      });

      zipFile.addBuffer(file, fileNameInsideZip, {
        mtime: new Date(0),
        mode: 0o644,
      });

      zipFile.end();
    });
  }

  // ============================
  // MÉTODOS DE NEXTCLOUD
  // ============================

  private readonly nextcloudConfig = {
    url: 'http://host.docker.internal:8080',
    username: 'nextcloud_user',
    password: 'BullAdmin2024@Secure!',
    basePath: '/remote.php/dav/files/nextcloud_user/',
  };

  private getNextcloudAuth(): { username: string; password: string } {
    return {
      username: this.configService.get<string>('nextcloud.username') ?? '',
      password: this.configService.get<string>('nextcloud.password') ?? '',
    };
  }

  // Método de prueba para verificar conectividad con Nextcloud
  async testNextcloudConnection(): Promise<any> {
    try {
      // Primer test: Verificar acceso básico con PROPFIND al directorio raíz del usuario
      const rootUrl = `${this.nextcloudConfig.url}/remote.php/dav/files/${this.nextcloudConfig.username}/`;

      console.log('🔍 TESTING - Root URL:', rootUrl);
      console.log('🔍 TESTING - Auth:', this.getNextcloudAuth());

      const response = await axios.request({
        method: 'PROPFIND',
        url: rootUrl,
        auth: this.getNextcloudAuth(),
        headers: {
          'Content-Type': 'text/xml',
          Depth: '1',
        },
        timeout: 10000,
      });

      console.log('✅ SUCCESS - Connection test passed:', response.status);
      return {
        success: true,
        status: response.status,
        message: 'Conexión exitosa con Nextcloud',
      };
    } catch (error) {
      console.error('❌ CONNECTION TEST FAILED:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data
          ? String(error.response.data).substring(0, 500)
          : null,
        headers: error.response?.headers,
      });

      return {
        success: false,
        status: error.response?.status,
        message: error.message,
        details: error.response?.data
          ? String(error.response.data).substring(0, 500)
          : 'No details available',
      };
    }
  }

  async uploadFile(
    file: Express.Multer.File,
    folder?: string,
    tipo?: string,
  ): Promise<any> {
    try {
      // Primero probar la conexión
      const connectionTest = await this.testNextcloudConnection();
      if (!connectionTest.success) {
        throw new Error(`Conexión fallida: ${connectionTest.message}`);
      }

      // Sanitizar nombre del archivo
      const sanitizedName = file.originalname
        .replace(/[^a-zA-Z0-9.-]/g, '_') // Reemplazar caracteres especiales
        .replace(/_{2,}/g, '_'); // Reemplazar múltiples _ por uno solo

      const fileName = `${Date.now()}-${sanitizedName}`;
      const folderPath = folder ? `${folder}/` : '';
      // Usar la misma estructura que el test de conexión
      const webdavPath = `/remote.php/dav/files/${this.nextcloudConfig.username}/${folderPath}${encodeURIComponent(fileName)}`;
      const fullUrl = `${this.nextcloudConfig.url}${webdavPath}`;

      // Debug logs
      console.log('🔍 DEBUG - Full URL:', fullUrl);
      console.log('🔍 DEBUG - Auth:', this.getNextcloudAuth());
      console.log('🔍 DEBUG - File size:', file.size);
      console.log('🔍 DEBUG - File mimetype:', file.mimetype);

      // Crear carpeta si no existe
      if (folder) {
        await this.createFolder(folder);
      }

      const response = await axios.put(fullUrl, file.buffer, {
        auth: this.getNextcloudAuth(),
        headers: {
          'Content-Type': file.mimetype,
        },
        timeout: 30000,
      });

      console.log('🔍 DEBUG - Response status:', response.status);

      this.logger.info(`Archivo subido a Nextcloud: ${fileName}`);

      return {
        fileName,
        originalName: file.originalname,
        size: file.size,
        mimetype: file.mimetype,
        folder: folder || 'root',
        tipo: tipo || 'documento',
        url: `/files/download/${fileName}?folder=${folder || ''}`,
        uploadedAt: new Date(),
      };
    } catch (error) {
      console.error('🚨 ERROR DETAILS:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        config: {
          url: error.config?.url,
          method: error.config?.method,
          auth: error.config?.auth,
        },
      });
      this.logger.error('Error al subir archivo a Nextcloud:', error);
      throw new HttpException(
        `Error al subir archivo: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async downloadFile(fileName: string, folder?: string): Promise<Buffer> {
    try {
      const folderPath = folder ? `${folder}/` : '';
      const webdavPath = `${this.nextcloudConfig.basePath}${folderPath}${fileName}`;
      const fullUrl = `${this.nextcloudConfig.url}${webdavPath}`;

      const response = await axios.get(fullUrl, {
        auth: this.getNextcloudAuth(),
        responseType: 'arraybuffer',
      });

      this.logger.info(`Archivo descargado desde Nextcloud: ${fileName}`);
      return Buffer.from(response.data);
    } catch (error) {
      this.logger.error('Error al descargar archivo desde Nextcloud:', error);
      throw new HttpException(
        `Archivo no encontrado: ${fileName}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  async listFiles(folder?: string): Promise<any[]> {
    try {
      const folderPath = folder ? `${folder}/` : '';
      const webdavPath = `${this.nextcloudConfig.basePath}${folderPath}`;
      const fullUrl = `${this.nextcloudConfig.url}${webdavPath}`;

      const response = await axios.request({
        method: 'PROPFIND',
        url: fullUrl,
        auth: this.getNextcloudAuth(),
        headers: {
          'Content-Type': 'text/xml',
          Depth: '1',
        },
      });

      // Parsear respuesta WebDAV (simplificado)
      const files = this.parseWebDAVResponse(response.data as string);
      this.logger.info(
        `Listado de archivos obtenido: ${files.length} archivos`,
      );

      return files;
    } catch (error) {
      this.logger.error('Error al listar archivos desde Nextcloud:', error);
      throw new HttpException(
        `Error al listar archivos: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async deleteFile(fileName: string, folder?: string): Promise<boolean> {
    try {
      const folderPath = folder ? `${folder}/` : '';
      const webdavPath = `${this.nextcloudConfig.basePath}${folderPath}${fileName}`;
      const fullUrl = `${this.nextcloudConfig.url}${webdavPath}`;

      await axios.delete(fullUrl, {
        auth: this.getNextcloudAuth(),
      });

      this.logger.info(`Archivo eliminado de Nextcloud: ${fileName}`);
      return true;
    } catch (error) {
      this.logger.error('Error al eliminar archivo de Nextcloud:', error);
      throw new HttpException(
        `Error al eliminar archivo: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  async getFileInfo(fileName: string, folder?: string): Promise<any> {
    try {
      const folderPath = folder ? `${folder}/` : '';
      const webdavPath = `${this.nextcloudConfig.basePath}${folderPath}${fileName}`;
      const fullUrl = `${this.nextcloudConfig.url}${webdavPath}`;

      const response = await axios.request({
        method: 'PROPFIND',
        url: fullUrl,
        auth: this.getNextcloudAuth(),
        headers: {
          'Content-Type': 'text/xml',
          Depth: '0',
        },
      });

      const fileInfo = this.parseWebDAVResponse(response.data as string)[0];
      this.logger.info(`Información de archivo obtenida: ${fileName}`);

      return fileInfo;
    } catch (error) {
      this.logger.error('Error al obtener información del archivo:', error);
      throw new HttpException(
        `Archivo no encontrado: ${fileName}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  private async createFolder(folderName: string): Promise<void> {
    try {
      const webdavPath = `${this.nextcloudConfig.basePath}${folderName}`;
      const fullUrl = `${this.nextcloudConfig.url}${webdavPath}`;

      await axios.request({
        method: 'MKCOL',
        url: fullUrl,
        auth: this.getNextcloudAuth(),
      });

      this.logger.info(`Carpeta creada en Nextcloud: ${folderName}`);
    } catch (error) {
      // Ignorar si la carpeta ya existe (código 405)
      if (error.response?.status !== 405) {
        this.logger.error('Error al crear carpeta:', error);
      }
    }
  }

  private parseWebDAVResponse(xmlData: string): Array<{
    name: string;
    path: string;
    type: string;
    size: number;
    lastModified: Date;
  }> {
    // Implementación básica de parseo WebDAV
    // En producción, usar una librería como 'fast-xml-parser'
    const files: Array<{
      name: string;
      path: string;
      type: string;
      size: number;
      lastModified: Date;
    }> = [];

    // Regex simple para extraer información básica
    const hrefRegex = /<d:href>([^<]+)<\/d:href>/g;

    let hrefMatch: RegExpExecArray | null;
    let index = 0;

    while ((hrefMatch = hrefRegex.exec(xmlData)) !== null) {
      if (index === 0) {
        // Saltar el primer elemento (directorio padre)
        index++;
        continue;
      }

      const href = hrefMatch[1];
      const fileName = path.basename(href);

      if (fileName && fileName !== '') {
        files.push({
          name: fileName,
          path: href,
          type: 'file',
          size: 0, // Se puede mejorar el parsing
          lastModified: new Date(),
        });
      }

      index++;
    }

    return files;
  }
}
