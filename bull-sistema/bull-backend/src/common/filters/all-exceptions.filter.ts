/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
} from '@nestjs/common';
import { Logger } from 'nestjs-pino';
import { HttpCustomException } from '../exceptions/http-custom.exception';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  constructor(private readonly logger: Logger) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();

    let statusCode = 500;
    let message = 'Error interno del servidor';
    let context = undefined;

    // 1. Tu HttpCustomException (prioridad #1)
    if (exception instanceof HttpCustomException) {
      statusCode = exception.statusCode;
      message = exception.message;
      context = exception.context;
    }
    // 2. HttpException de NestJS
    else if (exception instanceof HttpException) {
      statusCode = exception.getStatus();
      const responseData = exception.getResponse();
      if (typeof responseData === 'string') {
        message = responseData;
      } else if (typeof responseData === 'object' && responseData !== null) {
        message = (responseData as any).message || exception.message;
        if (Array.isArray(message)) {
          message = message.join(', ');
        }
      }
    }
    // 3. Error genérico de JavaScript
    else if (exception instanceof Error) {
      message = exception.message;
    }

    // Log del error
    this.logger.error(
      {
        message: '🚨 Error capturado',
        statusCode,
        error: message,
        path: request.url,
        method: request.method,
        context,
        stack: exception instanceof Error ? exception.stack : undefined,
      },
      'Exception',
    );

    // Respuesta estándar simple para el frontend
    const errorResponse: any = {
      success: false,
      statusCode,
      message,
      timestamp: new Date().toISOString(),
    };

    if (context) {
      errorResponse.context = context;
    }

    response.status(statusCode).json(errorResponse);
  }
}
