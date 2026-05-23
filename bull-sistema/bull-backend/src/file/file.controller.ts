/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Controller,
  Post,
  Get,
  Delete,
  Param,
  UseInterceptors,
  UploadedFile,
  Body,
  HttpException,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { FileService } from './file.service';
import { ApiTags, ApiConsumes, ApiBody, ApiOperation } from '@nestjs/swagger';

@ApiTags('Archivos')
@Controller('files')
export class FileController {
  constructor(private readonly fileService: FileService) {}

  @Post('upload')
  @ApiOperation({ summary: 'Subir archivo al servidor Nextcloud' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Archivo a subir',
    schema: {
      type: 'object',
      properties: {
        file: {
          type: 'string',
          format: 'binary',
          description: 'Archivo a subir',
        },
        folder: {
          type: 'string',
          description: 'Carpeta destino (ej: comprobantes, imagenes)',
        },
        tipo: {
          type: 'string',
          description: 'Tipo de documento (ej: factura, boleta, recibo)',
        },
      },
      required: ['file'],
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB límite
        fieldNameSize: 255,
        fieldSize: 1024 * 1024,
      },
    }),
  )
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body('folder') folder?: string,
    @Body('tipo') tipo?: string,
  ) {
    try {
      console.log(
        'Archivo recibido:',
        file ? file.originalname : 'No hay archivo',
      );
      console.log('Folder:', folder);
      console.log('Tipo:', tipo);

      if (!file) {
        throw new HttpException(
          'No se proporcionó archivo. Asegúrate de enviar el archivo con el campo "file"',
          HttpStatus.BAD_REQUEST,
        );
      }

      const result = await this.fileService.uploadFile(file, folder, tipo);
      return {
        success: true,
        message: 'Archivo subido exitosamente',
        data: result,
      };
    } catch (error) {
      console.error('Error en uploadFile:', error);
      throw new HttpException(
        `Error al subir archivo: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Post('test-upload')
  @ApiOperation({ summary: 'Endpoint de prueba para subir archivos' })
  @UseInterceptors(
    FileInterceptor('file', {
      limits: {
        fileSize: 10 * 1024 * 1024, // 10MB límite
      },
    }),
  )
  testUpload(@UploadedFile() file: Express.Multer.File) {
    console.log('Test upload - Archivo recibido:', file);
    return {
      success: true,
      message: 'Test exitoso',
      data: file
        ? {
            originalname: file.originalname,
            mimetype: file.mimetype,
            size: file.size,
          }
        : 'No hay archivo',
    };
  }

  @Get('download/:fileName')
  @ApiOperation({ summary: 'Descargar archivo del servidor' })
  async downloadFile(
    @Param('fileName') fileName: string,
    @Query('folder') folder?: string,
  ) {
    try {
      const fileBuffer = await this.fileService.downloadFile(fileName, folder);
      return {
        success: true,
        data: fileBuffer,
        fileName,
      };
    } catch (error) {
      throw new HttpException(
        `Error al descargar archivo: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Get('list')
  @ApiOperation({ summary: 'Listar archivos de una carpeta' })
  async listFiles(@Query('folder') folder?: string) {
    try {
      const files = await this.fileService.listFiles(folder);
      return {
        success: true,
        data: files,
      };
    } catch (error) {
      throw new HttpException(
        `Error al listar archivos: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Delete(':fileName')
  @ApiOperation({ summary: 'Eliminar archivo del servidor' })
  async deleteFile(
    @Param('fileName') fileName: string,
    @Query('folder') folder?: string,
  ) {
    try {
      const result = await this.fileService.deleteFile(fileName, folder);
      return {
        success: true,
        message: 'Archivo eliminado exitosamente',
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        `Error al eliminar archivo: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  @Get('info/:fileName')
  @ApiOperation({ summary: 'Obtener información de un archivo' })
  async getFileInfo(
    @Param('fileName') fileName: string,
    @Query('folder') folder?: string,
  ) {
    try {
      const fileInfo = await this.fileService.getFileInfo(fileName, folder);
      return {
        success: true,
        data: fileInfo,
      };
    } catch (error) {
      throw new HttpException(
        `Error al obtener información del archivo: ${error.message}`,
        HttpStatus.NOT_FOUND,
      );
    }
  }

  @Get('test-connection')
  @ApiOperation({ summary: 'Probar conexión con Nextcloud' })
  async testConnection() {
    try {
      const result = await this.fileService.testNextcloudConnection();
      return {
        success: result.success,
        message: result.message,
        data: result,
      };
    } catch (error) {
      throw new HttpException(
        `Error al probar conexión: ${error.message}`,
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }
}
