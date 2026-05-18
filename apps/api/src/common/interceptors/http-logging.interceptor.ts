import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { OperationalEventsService } from '../operational-events/operational-events.service';
import { MonitoringService } from '../../core/monitoring/monitoring.service';

type HttpLogEvent = {
  level: 'info' | 'warn' | 'error';
  message: string;
  requestId: string;
  method: string;
  route: string;
  statusCode: number;
  durationMs: number;
  timestamp: string;
};

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(HttpLoggingInterceptor.name);
  private readonly nodeEnv = (process.env.NODE_ENV ?? 'development').toLowerCase();
  private readonly isProduction = this.nodeEnv === 'production';

  constructor(
    private readonly operationalEventsService: OperationalEventsService,
    private readonly monitoringService: MonitoringService,
  ) {}

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();
    const response = httpContext.getResponse<Response>();
    const startedAt = Date.now();
    (request as Request & { startedAtMs?: number }).startedAtMs = startedAt;
    const requestId = request.requestId ?? 'unknown';
    const route = request.originalUrl ?? request.url;

    return next.handle().pipe(
      tap(() => {
        const statusCode = response.statusCode;
        const durationMs = Date.now() - startedAt;
        this.monitoringService.trackRequest(route, statusCode, durationMs);
        const event = this.buildLogEvent({
          message: 'Request completed',
          requestId,
          method: request.method,
          route,
          statusCode,
          durationMs,
        });
        this.write(event);
        if (statusCode >= 400) {
          this.operationalEventsService.emit({
            event: statusCode >= 500 ? 'HTTP_5XX' : 'HTTP_4XX',
            level: event.level,
            message: `${request.method} ${route} returned ${statusCode}`,
            requestId,
            statusCode,
          });
        }
      }),
      catchError((error: unknown) => {
        // Errors are logged by GlobalExceptionFilter to avoid duplicated output.
        return throwError(() => error);
      }),
    );
  }

  private buildLogEvent(input: Omit<HttpLogEvent, 'level' | 'timestamp'>): HttpLogEvent {
    return {
      ...input,
      level: this.resolveLevel(input.statusCode),
      timestamp: new Date().toISOString(),
    };
  }

  private resolveLevel(statusCode: number): HttpLogEvent['level'] {
    if (statusCode >= 500) {
      return 'error';
    }
    if (statusCode >= 400) {
      return 'warn';
    }
    return 'info';
  }

  private write(event: HttpLogEvent): void {
    const message = this.isProduction
      ? JSON.stringify(event)
      : this.formatHumanReadable(event);

    if (event.level === 'error') {
      this.logger.error(message);
      return;
    }
    if (event.level === 'warn') {
      this.logger.warn(message);
      return;
    }
    this.logger.log(message);
  }

  private formatHumanReadable(event: HttpLogEvent): string {
    const status = this.colorizeStatus(event.statusCode);
    return [
      `${event.method.padEnd(6)}`,
      `${event.route}`,
      `status=${status}`,
      `duration=${event.durationMs}ms`,
      `requestId=${event.requestId}`,
    ].join(' | ');
  }

  private colorizeStatus(statusCode: number): string {
    if (statusCode >= 500) {
      return `\u001b[31m${statusCode}\u001b[0m`;
    }
    if (statusCode >= 400) {
      return `\u001b[33m${statusCode}\u001b[0m`;
    }
    return `\u001b[32m${statusCode}\u001b[0m`;
  }
}
