import { Injectable } from '@nestjs/common';
import * as os from 'os';

interface RequestMetricsData {
  totalRequests: number;
  statusCodes: Record<string, number>;
  endpointCounts: Record<string, number>;
  avgResponseTime: number;
  responseTimes: number[];
  requestsPerMinute: number[];
  minuteTimestamps: number[];
}

interface EmailMetricsData {
  sent: Record<string, number>;
  failed: Record<string, number>;
  totalSent: number;
  totalFailed: number;
}

export interface MonitoringSnapshot {
  system: {
    uptime: number;
    cpuUsage: number;
    cpuCores: number;
    loadAvg: number[];
    memoryTotal: number;
    memoryFree: number;
    memoryUsed: number;
    memoryUsedPercent: number;
    processMemory: {
      rss: number;
      heapTotal: number;
      heapUsed: number;
      heapUsedPercent: number;
      external: number;
    };
    platform: string;
    arch: string;
    nodeVersion: string;
  };
  requests: {
    totalRequests: number;
    statusCodes: Record<string, number>;
    avgResponseTime: number;
    topEndpoints: Array<{ path: string; count: number }>;
    requestsPerMinute: number[];
    minuteTimestamps: number[];
  };
  emails: {
    sent: Record<string, number>;
    failed: Record<string, number>;
    totalSent: number;
    totalFailed: number;
  };
}

@Injectable()
export class MonitoringService {
  private static readonly MAX_RESPONSE_TIMES = 1000;
  private static readonly MAX_RPM_ENTRIES = 60;
  private static readonly TOP_ENDPOINTS_LIMIT = 15;

  private readonly metrics: RequestMetricsData = {
    totalRequests: 0,
    statusCodes: {},
    endpointCounts: {},
    avgResponseTime: 0,
    responseTimes: [],
    requestsPerMinute: [],
    minuteTimestamps: [],
  };

  private readonly emailMetrics: EmailMetricsData = {
    sent: {},
    failed: {},
    totalSent: 0,
    totalFailed: 0,
  };

  private currentMinuteCount = 0;
  private currentMinuteStart = Math.floor(Date.now() / 60_000);

  /**
   * Registra uma requisição HTTP completada.
   * Chamado pelo HttpLoggingInterceptor a cada request.
   */
  trackRequest(path: string, statusCode: number, durationMs: number): void {
    this.metrics.totalRequests++;

    const codeKey = String(statusCode);
    this.metrics.statusCodes[codeKey] =
      (this.metrics.statusCodes[codeKey] || 0) + 1;

    const simplePath = path.split('?')[0];
    this.metrics.endpointCounts[simplePath] =
      (this.metrics.endpointCounts[simplePath] || 0) + 1;

    this.metrics.responseTimes.push(durationMs);
    if (this.metrics.responseTimes.length > MonitoringService.MAX_RESPONSE_TIMES) {
      this.metrics.responseTimes.shift();
    }

    this.metrics.avgResponseTime =
      this.metrics.responseTimes.reduce((a, b) => a + b, 0) /
      this.metrics.responseTimes.length;

    const nowMinute = Math.floor(Date.now() / 60_000);
    if (nowMinute !== this.currentMinuteStart) {
      this.metrics.requestsPerMinute.push(this.currentMinuteCount);
      this.metrics.minuteTimestamps.push(this.currentMinuteStart * 60_000);
      if (this.metrics.requestsPerMinute.length > MonitoringService.MAX_RPM_ENTRIES) {
        this.metrics.requestsPerMinute.shift();
        this.metrics.minuteTimestamps.shift();
      }
      this.currentMinuteCount = 0;
      this.currentMinuteStart = nowMinute;
    }
    this.currentMinuteCount++;
  }

  /**
   * Registra um e-mail enviado com sucesso por tipo.
   */
  trackEmailSent(type: string): void {
    const key = type || 'unknown';
    this.emailMetrics.sent[key] = (this.emailMetrics.sent[key] || 0) + 1;
    this.emailMetrics.totalSent += 1;
  }

  /**
   * Registra uma falha no envio de e-mail por tipo.
   */
  trackEmailFailed(type: string): void {
    const key = type || 'unknown';
    this.emailMetrics.failed[key] = (this.emailMetrics.failed[key] || 0) + 1;
    this.emailMetrics.totalFailed += 1;
  }

  /**
   * Retorna o snapshot completo de métricas do servidor.
   */
  getSnapshot(): MonitoringSnapshot {
    const memUsage = process.memoryUsage();
    const cpus = os.cpus();
    const loadAvg = os.loadavg();
    const totalMem = os.totalmem();
    const freeMem = os.freemem();

    const cpuUsage =
      cpus.length > 0
        ? cpus.reduce((sum, cpu) => {
            const total = Object.values(cpu.times).reduce((a, b) => a + b, 0);
            return sum + ((total - cpu.times.idle) / total) * 100;
          }, 0) / cpus.length
        : 0;

    const topEndpoints = Object.entries(this.metrics.endpointCounts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, MonitoringService.TOP_ENDPOINTS_LIMIT)
      .map(([path, count]) => ({ path, count }));

    return {
      system: {
        uptime: Math.floor(process.uptime()),
        cpuUsage: Math.round(cpuUsage * 100) / 100,
        cpuCores: cpus.length,
        loadAvg,
        memoryTotal: totalMem,
        memoryFree: freeMem,
        memoryUsed: totalMem - freeMem,
        memoryUsedPercent:
          Math.round(((totalMem - freeMem) / totalMem) * 10_000) / 100,
        processMemory: {
          rss: memUsage.rss,
          heapTotal: memUsage.heapTotal,
          heapUsed: memUsage.heapUsed,
          heapUsedPercent:
            Math.round((memUsage.heapUsed / memUsage.heapTotal) * 10_000) / 100,
          external: memUsage.external,
        },
        platform: os.platform(),
        arch: os.arch(),
        nodeVersion: process.version,
      },
      requests: {
        totalRequests: this.metrics.totalRequests,
        statusCodes: { ...this.metrics.statusCodes },
        avgResponseTime: Math.round(this.metrics.avgResponseTime * 100) / 100,
        topEndpoints,
        requestsPerMinute: [...this.metrics.requestsPerMinute],
        minuteTimestamps: [...this.metrics.minuteTimestamps],
      },
      emails: {
        sent: { ...this.emailMetrics.sent },
        failed: { ...this.emailMetrics.failed },
        totalSent: this.emailMetrics.totalSent,
        totalFailed: this.emailMetrics.totalFailed,
      },
    };
  }
}
