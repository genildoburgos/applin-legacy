import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';

interface ErrorResponseBody {
  timestamp: string;
  path: string;
  statusCode: number;
  errorCode: string;
  message: string;
  requestId: string;
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  private readonly isProduction =
    (process.env.NODE_ENV ?? 'development').toLowerCase() === 'production';

  catch(exception: unknown, host: ArgumentsHost): void {
    const context = host.switchToHttp();
    const request = context.getRequest<Request>();
    const response = context.getResponse<Response>();

    const statusCode = this.getStatusCode(exception);
    const { errorCode, message } = this.getErrorDetails(exception, statusCode);
    const requestId = request.requestId ?? 'unknown';

    const payload: ErrorResponseBody = {
      timestamp: new Date().toISOString(),
      path: request.originalUrl ?? request.url,
      statusCode,
      errorCode,
      message,
      requestId,
    };

    const exceptionStack =
      exception instanceof Error && !this.isProduction ? exception.stack : undefined;

    this.logger.error(
      JSON.stringify({
        level: 'error',
        message: 'Unhandled exception',
        requestId,
        method: request.method,
        route: request.originalUrl ?? request.url,
        statusCode,
        errorCode,
        exceptionStack,
      }),
    );

    response.setHeader('x-request-id', requestId);
    response.status(statusCode).json(payload);
  }

  private getStatusCode(exception: unknown): number {
    if (exception instanceof HttpException) {
      return exception.getStatus();
    }
    return HttpStatus.INTERNAL_SERVER_ERROR;
  }

  private getErrorDetails(
    exception: unknown,
    statusCode: number,
  ): { errorCode: string; message: string } {
    if (statusCode >= HttpStatus.INTERNAL_SERVER_ERROR) {
      return {
        errorCode: 'INTERNAL_ERROR',
        message: 'Internal server error',
      };
    }

    if (exception instanceof HttpException) {
      const response = exception.getResponse();
      if (typeof response === 'string') {
        return {
          errorCode: this.mapErrorCode(statusCode),
          message: response,
        };
      }

      if (this.isHttpErrorResponse(response)) {
        const errorCode =
          typeof response.errorCode === 'string'
            ? response.errorCode
            : typeof response.code === 'string'
              ? response.code
            : this.mapErrorCode(statusCode);

        const message = this.normalizeMessage(response.message);
        return { errorCode, message };
      }

      return {
        errorCode: this.mapErrorCode(statusCode),
        message: exception.message,
      };
    }

    return {
      errorCode: 'INTERNAL_ERROR',
      message: 'Internal server error',
    };
  }

  private isHttpErrorResponse(
    value: unknown,
  ): value is { errorCode?: unknown; code?: unknown; message?: unknown } {
    return typeof value === 'object' && value !== null;
  }

  private normalizeMessage(message: unknown): string {
    if (Array.isArray(message)) {
      const messages = message.filter((item): item is string => typeof item === 'string');
      if (messages.length > 0) {
        return messages.join('; ');
      }
    }

    if (typeof message === 'string' && message.trim().length > 0) {
      return message;
    }

    return 'Unexpected error';
  }

  private mapErrorCode(statusCode: number): string {
    switch (statusCode) {
      case HttpStatus.BAD_REQUEST:
        return 'VALIDATION_ERROR';
      case HttpStatus.UNAUTHORIZED:
        return 'UNAUTHORIZED';
      case HttpStatus.FORBIDDEN:
        return 'FORBIDDEN';
      case HttpStatus.NOT_FOUND:
        return 'NOT_FOUND';
      case HttpStatus.TOO_MANY_REQUESTS:
        return 'TOO_MANY_REQUESTS';
      case HttpStatus.PAYMENT_REQUIRED:
        return 'PAYMENT_REQUIRED';
      default:
        return 'INTERNAL_ERROR';
    }
  }
}
