import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class UploadFileDto {
  @ApiProperty({
    description: 'Carpeta de destino',
    example: 'comprobantes',
    required: false,
  })
  @IsOptional()
  @IsString()
  folder?: string;

  @ApiProperty({
    description: 'Tipo de documento',
    example: 'factura',
    required: false,
  })
  @IsOptional()
  @IsString()
  tipo?: string;
}

export interface FileUploadResponse {
  fileName: string;
  originalName: string;
  size: number;
  mimetype: string;
  folder: string;
  tipo: string;
  url: string;
  uploadedAt: Date;
}

export interface FileInfo {
  name: string;
  path: string;
  type: string;
  size: number;
  lastModified: Date;
}
