import {
  CallHandler,
  ExecutionContext,
  HttpException,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { Observable, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

@Injectable()
export class HttpLoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger(HttpLoggingInterceptor.name);

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const httpContext = context.switchToHttp();
    const request = httpContext.getRequest<Request>();
    const response = httpContext.getResponse<Response>();
    const startedAt = Date.now();
    const requestId = request.requestId ?? 'unknown';
    const route = request.originalUrl ?? request.url;

    return next.handle().pipe(
      tap(() => {
        const durationMs = Date.now() - startedAt;
        this.logger.log(
          JSON.stringify({
            level: 'info',
            message: 'Request completed',
            requestId,
            method: request.method,
            route,
            statusCode: response.statusCode,
            durationMs,
          }),
        );
      }),
      catchError((error: unknown) => {
        const durationMs = Date.now() - startedAt;
        const statusCode =
          error instanceof HttpException ? error.getStatus() : response.statusCode;

        this.logger.error(
          JSON.stringify({
            level: 'error',
            message: 'Request failed',
            requestId,
            method: request.method,
            route,
            statusCode,
            durationMs,
          }),
        );
        return throwError(() => error);
      }),
    );
  }
}
