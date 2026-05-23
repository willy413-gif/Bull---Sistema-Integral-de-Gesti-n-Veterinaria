export interface ExceptionResponse {
  statusCode: number;
  message: string | object;
  traceId: string;
  timestamp: string;
}
