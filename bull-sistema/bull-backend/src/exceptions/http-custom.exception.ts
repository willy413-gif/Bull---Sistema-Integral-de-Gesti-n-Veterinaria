/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { HttpException, HttpStatus } from '@nestjs/common';

export class HttpCustomException extends HttpException {
  constructor(
    message: string,
    status: HttpStatus = HttpStatus.INTERNAL_SERVER_ERROR,
    error?: any,
  ) {
    super(
      {
        message,
        statusCode: status,
        timestamp: new Date().toISOString(),
        error: error?.message || error,
      },
      status,
    );
  }
}
