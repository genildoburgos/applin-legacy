import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { OperationalEventsService } from '../operational-events/operational-events.service';

interface ErrorResponseBody {
  timestamp: string;
  path: string;
  statusCode: number;
  errorCode: string;
  message: string;
  requestId: string;
}

type ErrorLogEvent = {
  level: 'warn' | 'error';
  message: string;
  requestId: string;
  method: string;
  route: string;
  statusCode: number;
  errorCode: string;
  durationMs?: number;
  timestamp: string;
  stackTrace?: string[];
};

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  private readonly logger = new Logger(GlobalExceptionFilter.name);
  private readonly nodeEnv = (process.env.NODE_ENV ?? 'development').toLowerCase();
  private readonly isProduction = this.nodeEnv === 'production';
  private readonly maxStackLines = Number(process.env.LOG_STACK_MAX_LINES ?? 12);

  constructor(
    private readonly operationalEventsService: OperationalEventsService,
  ) {}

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

    const logEvent: ErrorLogEvent = {
      level: this.resolveLevel(statusCode),
      message,
      requestId,
      method: request.method,
      route: request.originalUrl ?? request.url,
      statusCode,
      errorCode,
      durationMs: this.getDurationMs(request),
      timestamp: payload.timestamp,
      stackTrace: this.getStackTrace(exception),
    };

    this.write(logEvent);
    this.operationalEventsService.emit({
      event: 'HTTP_EXCEPTION',
      level: logEvent.level,
      message: `${errorCode}: ${message}`,
      requestId,
      statusCode,
    });

    response.setHeader('x-request-id', requestId);
    response.status(statusCode).json(payload);
  }

  private write(event: ErrorLogEvent): void {
    const output = this.isProduction
      ? this.formatStructured(event)
      : this.formatHumanReadable(event);

    if (event.level === 'warn') {
      this.logger.warn(output);
      return;
    }

    if (event.stackTrace && event.stackTrace.length > 0) {
      this.logger.error(output, event.stackTrace.join('\n'));
      return;
    }

    this.logger.error(output);
  }

  private formatStructured(event: ErrorLogEvent): string {
    return JSON.stringify({
      level: event.level,
      message: 'HTTP exception',
      requestId: event.requestId,
      method: event.method,
      route: event.route,
      statusCode: event.statusCode,
      errorCode: event.errorCode,
      errorMessage: event.message,
      durationMs: event.durationMs,
      stackTrace: event.stackTrace,
      timestamp: event.timestamp,
    });
  }

  private formatHumanReadable(event: ErrorLogEvent): string {
    const lines = [
      '[HTTP_EXCEPTION]',
      `method: ${event.method}`,
      `route: ${event.route}`,
      `statusCode: ${event.statusCode}`,
      `errorCode: ${event.errorCode}`,
      `message: ${event.message}`,
      `requestId: ${event.requestId}`,
      `durationMs: ${event.durationMs ?? 'n/a'}`,
    ];

    if (event.stackTrace && event.stackTrace.length > 0) {
      lines.push('stackTrace:');
      lines.push(...event.stackTrace.map((line) => `  ${line}`));
    }

    return lines.join('\n');
  }

  private getDurationMs(request: Request): number | undefined {
    const startedAt = (request as Request & { startedAtMs?: number }).startedAtMs;
    if (typeof startedAt !== 'number') {
      return undefined;
    }
    return Date.now() - startedAt;
  }

  private getStackTrace(exception: unknown): string[] | undefined {
    if (this.isProduction) {
      return undefined;
    }

    if (!(exception instanceof Error) || typeof exception.stack !== 'string') {
      return undefined;
    }

    const safeMax = Number.isFinite(this.maxStackLines)
      ? Math.max(1, this.maxStackLines)
      : 12;

    return exception.stack
      .split('\n')
      .map((line) => line.trimEnd())
      .filter((line) => line.trim().length > 0)
      .slice(0, safeMax);
  }

  private resolveLevel(statusCode: number): ErrorLogEvent['level'] {
    return statusCode >= HttpStatus.INTERNAL_SERVER_ERROR ? 'error' : 'warn';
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
