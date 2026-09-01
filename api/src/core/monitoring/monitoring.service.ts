import { Injectable, Logger } from '@nestjs/common';
import * as os from 'os';
import * as http from 'http';
import { exec } from 'child_process';
import { promisify } from 'util';

const execPromise = promisify(exec);


interface RequestMetricsData {
  totalRequests: number;
  statusCodes: Record<string, number>;
  endpointCounts: Record<string, number>;
  avgResponseTime: number;
  responseTimes: number[];
  requestsPerMinute: number[];
  minuteTimestamps: number[];
  recentRequests: Array<{ path: string; timestamp: number; durationMs: number; statusCode: number }>;
}

interface EmailMetricsData {
  sent: Record<string, number>;
  failed: Record<string, number>;
  totalSent: number;
  totalFailed: number;
}

interface ResumeMetricsData {
  totalGenerated: number;
  totalFailed: number;
  byLanguage: Record<string, number>;
  byTemplate: Record<string, number>;
  lastGeneratedAt: number | null;
}

interface BillingMetricsData {
  checkoutsCreated: number;
  paymentsApproved: number;
  paymentsFailed: number;
  totalRevenue: number;
  couponDeliveries: number;
}

interface KitMetricsData {
  generationsStarted: number;
  generationsCompleted: number;
  generationsFailed: number;
  deliveriesCompleted: number;
  deliveriesFailed: number;
  dlqEntries: number;
  downloadsServed: number;
}

interface AiMetricsData {
  successCount: number;
  errorsCount: number;
  durationMs: number;
  byModel: Record<string, { successCount: number; errorsCount: number; durationMs: number }>;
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
    hostname: string;
  };
  requests: {
    totalRequests: number;
    statusCodes: Record<string, number>;
    avgResponseTime: number;
    p95ResponseTime: number;
    p99ResponseTime: number;
    topEndpoints: Array<{ path: string; count: number }>;
    requestsPerMinute: number[];
    minuteTimestamps: number[];
    recentRequests: Array<{ path: string; timestamp: number; durationMs: number; statusCode: number }>;
  };
  emails: {
    sent: Record<string, number>;
    failed: Record<string, number>;
    totalSent: number;
    totalFailed: number;
  };
  resumes: {
    totalGenerated: number;
    totalFailed: number;
    byLanguage: Record<string, number>;
    byTemplate: Record<string, number>;
    lastGeneratedAt: number | null;
  };
  billing: {
    checkoutsCreated: number;
    paymentsApproved: number;
    paymentsFailed: number;
    totalRevenue: number;
    couponDeliveries: number;
  };
  kits: KitMetricsData;
  ai: {
    successCount: number;
    errorsCount: number;
    avgDurationMs: number;
    byModel: Record<
      string,
      { successCount: number; errorsCount: number; avgDurationMs: number }
    >;
  };
  vps?: {
    containers: Array<{
      name: string;
      state: string;
      status: string;
      restarts: number;
      memoryUsageBytes: number;
      memoryLimitBytes: number;
      memoryPercent: number;
      cpuPercent: number;
    }>;
    disk: {
      totalGb: number;
      usedGb: number;
      percent: number;
    } | null;
  };
}

@Injectable()
export class MonitoringService {
  private readonly logger = new Logger(MonitoringService.name);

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
    recentRequests: [],
  };

  private readonly emailMetrics: EmailMetricsData = {
    sent: {},
    failed: {},
    totalSent: 0,
    totalFailed: 0,
  };

  private readonly resumeMetrics: ResumeMetricsData = {
    totalGenerated: 0,
    totalFailed: 0,
    byLanguage: {},
    byTemplate: {},
    lastGeneratedAt: null,
  };

  private readonly billingMetrics: BillingMetricsData = {
    checkoutsCreated: 0,
    paymentsApproved: 0,
    paymentsFailed: 0,
    totalRevenue: 0,
    couponDeliveries: 0,
  };

  private readonly kitMetrics: KitMetricsData = {
    generationsStarted: 0,
    generationsCompleted: 0,
    generationsFailed: 0,
    deliveriesCompleted: 0,
    deliveriesFailed: 0,
    dlqEntries: 0,
    downloadsServed: 0,
  };

  private readonly aiMetrics: AiMetricsData = {
    successCount: 0,
    errorsCount: 0,
    durationMs: 0,
    byModel: {},
  };

  private currentMinuteCount = 0;
  private currentMinuteStart = Math.floor(Date.now() / 60_000);

  // Cache variables to prevent overloading system and Docker socket during high-frequency polling
  private cachedContainers: any[] = [];
  private cachedDisk: { totalGb: number; usedGb: number; percent: number } | null = null;
  private lastSystemMetricsFetch = 0;
  private activeSystemMetricsPromise: Promise<[any[], any | null]> | null = null;
  private static readonly SYSTEM_METRICS_CACHE_TTL = 15_000; // 15 seconds

  private logMetric(event: string, value: number): void {
    this.logger.log(JSON.stringify({ event, value }));
  }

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

    this.metrics.recentRequests.unshift({
      path: simplePath,
      timestamp: Date.now(),
      durationMs,
      statusCode,
    });
    if (this.metrics.recentRequests.length > 100) {
      this.metrics.recentRequests.pop();
    }
  }

  /**
   * Registra um e-mail enviado com sucesso por tipo.
   */
  trackEmailSent(type: string): void {
    const key = type || 'unknown';
    this.emailMetrics.sent[key] = (this.emailMetrics.sent[key] || 0) + 1;
    this.emailMetrics.totalSent += 1;
    this.logMetric(`emails_sent_${key}`, 1);
  }

  /**
   * Registra uma falha no envio de e-mail por tipo.
   */
  trackEmailFailed(type: string): void {
    const key = type || 'unknown';
    this.emailMetrics.failed[key] = (this.emailMetrics.failed[key] || 0) + 1;
    this.emailMetrics.totalFailed += 1;
    this.logMetric(`emails_failed_${key}`, 1);
  }

  /**
   * Registra uma geração de currículo com sucesso.
   */
  trackResumeGenerated(language: string, template: string): void {
    this.resumeMetrics.totalGenerated++;
    this.resumeMetrics.lastGeneratedAt = Date.now();
    const langKey = language || 'unknown';
    this.resumeMetrics.byLanguage[langKey] = (this.resumeMetrics.byLanguage[langKey] || 0) + 1;
    const tempKey = template || 'unknown';
    this.resumeMetrics.byTemplate[tempKey] = (this.resumeMetrics.byTemplate[tempKey] || 0) + 1;

    this.logMetric('resumes_totalGenerated', 1);
    this.logMetric(`resumes_lang_${langKey}`, 1);
    this.logMetric(`resumes_template_${tempKey}`, 1);
  }

  /**
   * Registra uma falha na geração de currículo.
   */
  trackResumeFailed(): void {
    this.resumeMetrics.totalFailed++;
    this.logMetric('resumes_totalFailed', 1);
  }

  /**
   * Registra a criação de um checkout (preferência de pagamento).
   */
  trackCheckoutCreated(): void {
    this.billingMetrics.checkoutsCreated++;
    this.logMetric('billing_checkoutsCreated', 1);
  }

  /**
   * Registra um pagamento aprovado com o valor em centavos.
   */
  trackPaymentApproved(amountInCents: number): void {
    this.billingMetrics.paymentsApproved++;
    this.billingMetrics.totalRevenue += amountInCents;
    this.logMetric('billing_paymentsApproved', 1);
    this.logMetric('billing_totalRevenue', amountInCents);
  }

  /**
   * Registra uma entrega realizada via cupom admin gratuito (sem pagamento real).
   * Não incrementa paymentsApproved nem totalRevenue para manter métricas de conversão limpas.
   */
  trackCouponDelivery(): void {
    this.billingMetrics.couponDeliveries++;
    this.logMetric('billing_couponDeliveries', 1);
  }

  /**
   * Registra um pagamento que falhou ou foi rejeitado.
   */
  trackPaymentFailed(): void {
    this.billingMetrics.paymentsFailed++;
    this.logMetric('billing_paymentsFailed', 1);
  }

  trackServiceGenerationStarted(serviceInstanceId: string, userId: string, serviceId: string): void {
    this.kitMetrics.generationsStarted += 1;
    this.logger.log(JSON.stringify({ event: 'SERVICE_GENERATION_STARTED', serviceInstanceId, userId, serviceId, timestamp: Date.now(), status: 'STARTED' }));
  }

  trackServiceGenerationCompleted(serviceInstanceId: string, durationMs: number, status: 'COMPLETED' | 'FAILED', materialsGenerated: string[]): void {
    if (status === 'COMPLETED') this.kitMetrics.generationsCompleted += 1;
    else this.kitMetrics.generationsFailed += 1;
    this.logger.log(JSON.stringify({ event: `SERVICE_GENERATION_${status}`, serviceInstanceId, durationMs, status, materialsGenerated, timestamp: Date.now() }));
  }

  trackServiceDeliveryCompletedLegacy(serviceInstanceId: string, userId: string): void {
    this.kitMetrics.deliveriesCompleted += 1;
    this.logger.log(JSON.stringify({ event: 'SERVICE_DELIVERY_COMPLETED', serviceInstanceId, userId, timestamp: Date.now() }));
  }

  trackServiceDeliveryCompleted(serviceInstanceId: string, userId: string, serviceId: string): void {
    this.kitMetrics.deliveriesCompleted += 1;
    this.logger.log(JSON.stringify({ event: 'SERVICE_DELIVERY_COMPLETED', serviceInstanceId, serviceId, userId, timestamp: Date.now() }));
  }

  trackServiceDeliveryFailedLegacy(serviceInstanceId: string, orderId: string, retryCount: number, error: string): void {
    this.kitMetrics.deliveriesFailed += 1;
    this.logger.error(JSON.stringify({ event: 'SERVICE_DELIVERY_FAILED', serviceInstanceId, orderId, retryCount, error, timestamp: Date.now() }));
  }

  trackServiceDeliveryFailed(serviceInstanceId: string, orderId: string, retryCount: number, error: string, serviceId: string): void {
    this.kitMetrics.deliveriesFailed += 1;
    this.logger.error(JSON.stringify({ event: 'SERVICE_DELIVERY_FAILED', serviceInstanceId, serviceId, orderId, retryCount, error, timestamp: Date.now() }));
  }

  trackDlqEntry(serviceInstanceId: string, orderId: string, retryCount: number, reason: string): void {
    this.kitMetrics.dlqEntries += 1;
    this.logger.error(JSON.stringify({ event: 'DLQ_ENTRY_CREATED', serviceInstanceId, orderId, retryCount, reason, timestamp: Date.now() }));
  }

  trackMaterialDownloaded(serviceInstanceId: string, materialType: string, userId: string): void {
    this.kitMetrics.downloadsServed += 1;
    this.logger.log(JSON.stringify({ event: 'SERVICE_MATERIAL_DOWNLOADED', serviceInstanceId, materialType, userId, timestamp: Date.now() }));
  }

  trackPaymentConfirmed(orderId: string, userId: string, serviceId: string | undefined, amount: number | undefined): void {
    this.logger.log(JSON.stringify({ event: 'PAYMENT_CONFIRMED', orderId, userId, serviceId: serviceId ?? null, amount: amount ?? null, provider: 'MERCADO_PAGO', timestamp: Date.now() }));
  }

  /**
   * Registra uma chamada de IA bem-sucedida.
   */
  trackAiGeneration(durationMs: number): void {
    this.aiMetrics.successCount += 1;
    this.aiMetrics.durationMs += durationMs;
    this.logMetric('ai_generation_success_count', 1);
    this.logMetric('ai_generation_time_sum', durationMs);
  }

  /**
   * Registra uma chamada de IA bem-sucedida por modelo.
   */
  trackAiGenerationByModel(modelName: string, durationMs: number): void {
    const safeModelName = modelName.replace(/[^a-zA-Z0-9-_]/g, '_');
    const metrics = this.aiMetrics.byModel[safeModelName] ??= { successCount: 0, errorsCount: 0, durationMs: 0 };
    metrics.successCount += 1;
    metrics.durationMs += durationMs;
    this.logMetric(`ai_model_${safeModelName}_success`, 1);
    this.logMetric(`ai_model_${safeModelName}_time_sum`, durationMs);
  }

  /**
   * Registra uma falha de chamada de IA.
   */
  trackAiError(): void {
    this.aiMetrics.errorsCount += 1;
    this.logMetric('ai_errors_count', 1);
  }

  /**
   * Registra uma falha de chamada de IA por modelo.
   */
  trackAiErrorByModel(modelName: string): void {
    const safeModelName = modelName.replace(/[^a-zA-Z0-9-_]/g, '_');
    const metrics = this.aiMetrics.byModel[safeModelName] ??= { successCount: 0, errorsCount: 0, durationMs: 0 };
    metrics.errorsCount += 1;
    this.logMetric(`ai_model_${safeModelName}_errors`, 1);
  }

  private queryDockerSocket(path: string, timeout = 2000): Promise<any> {
    return new Promise((resolve, reject) => {
      const proxyUrl = process.env.DOCKER_PROXY_URL;
      let options: http.RequestOptions;

      if (proxyUrl) {
        try {
          const parsedUrl = new URL(proxyUrl);
          options = {
            hostname: parsedUrl.hostname,
            port: parsedUrl.port || 80,
            path: path,
            method: 'GET',
            timeout: timeout,
          };
        } catch (err) {
          return reject(new Error(`Invalid DOCKER_PROXY_URL: ${err instanceof Error ? err.message : 'unknown'}`));
        }
      } else {
        options = {
          socketPath: '/var/run/docker.sock',
          path: path,
          method: 'GET',
          timeout: timeout,
        };
      }

      const req = http.request(options, (res) => {
        // MUST listen to error on response stream to prevent silent crash on socket hangup
        res.on('error', (err) => {
          reject(err);
        });

        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch {
            resolve(null);
          }
        });
      });

      req.on('timeout', () => {
        req.destroy();
        reject(new Error('Request timeout'));
      });

      req.on('error', (err) => {
        reject(err);
      });

      req.end();
    });
  }

  async getContainersMetrics(): Promise<any[]> {
    try {
      const containers = (await this.queryDockerSocket('/containers/json?all=true')) as any[];
      if (!containers || !Array.isArray(containers)) return [];

      const filteredContainers = containers.filter(container => {
        const name = container.Names[0]?.replace('/', '') || container.Id.substring(0, 12);
        return name.includes('applin');
      });

      const promises = filteredContainers.map(async (container) => {
        const name = container.Names[0]?.replace('/', '') || container.Id.substring(0, 12);
        const state = container.State;
        const status = container.Status;

        let restarts = 0;
        try {
          const details = await this.queryDockerSocket(`/containers/${container.Id}/json`);
          restarts = details?.RestartCount ?? 0;
        } catch {
          // Ignora erros de containers individuais
        }

        let cpuPercent = 0;
        let memoryUsageBytes = 0;
        let memoryLimitBytes = 0;
        let memoryPercent = 0;

        if (state === 'running') {
          try {
            const stats = await this.queryDockerSocket(`/containers/${container.Id}/stats?stream=false`, 5000);
            if (stats) {
              const usage = stats.memory_stats.usage ?? 0;
              const cache = stats.memory_stats.stats?.inactive_file ?? 0;
              memoryUsageBytes = Math.max(0, usage - cache);
              memoryLimitBytes = stats.memory_stats.limit ?? 0;
              memoryPercent = memoryLimitBytes > 0 ? (memoryUsageBytes / memoryLimitBytes) * 100 : 0;

              const cpuDelta = stats.cpu_stats.cpu_usage.total_usage - stats.precpu_stats.cpu_usage.total_usage;
              const systemDelta = stats.cpu_stats.system_cpu_usage - stats.precpu_stats.system_cpu_usage;
              const onlineCpus = stats.cpu_stats.online_cpus ?? stats.cpu_stats.cpu_usage.percpu_usage?.length ?? 1;

              if (systemDelta > 0 && cpuDelta > 0) {
                cpuPercent = (cpuDelta / systemDelta) * onlineCpus * 100;
              }
            }
          } catch {
            // Ignora erros de containers individuais
          }
        }

        return {
          name,
          state,
          status,
          restarts,
          memoryUsageBytes,
          memoryLimitBytes,
          memoryPercent: Math.round(memoryPercent * 100) / 100,
          cpuPercent: Math.round(cpuPercent * 100) / 100,
        };
      });

      return await Promise.all(promises);
    } catch (error) {
      this.logger.debug('Não foi possível obter métricas do Docker (esperado fora de prod): ' + error.message);
      return [];
    }
  }

  async getDiskUsage(): Promise<{ totalGb: number; usedGb: number; percent: number } | null> {
    const isWindows = process.platform === 'win32';
    if (isWindows) return null;

    try {
      const { stdout } = await execPromise("df -Bg / | tail -n 1");
      const parts = stdout.trim().split(/\s+/);
      if (parts.length >= 5) {
        const totalGb = parseInt(parts[1].replace('G', ''), 10);
        const usedGb = parseInt(parts[2].replace('G', ''), 10);
        const percent = parseInt(parts[4].replace('%', ''), 10);
        return { totalGb, usedGb, percent };
      }
    } catch (e) {
      this.logger.error('Erro ao ler uso de disco:', e);
    }
    return null;
  }

  /**
   * Retorna o snapshot completo de métricas do servidor.
   */
  async getSnapshot(): Promise<MonitoringSnapshot> {
    const now = Date.now();
    let containers = this.cachedContainers;
    let disk = this.cachedDisk;

    if (now - this.lastSystemMetricsFetch > MonitoringService.SYSTEM_METRICS_CACHE_TTL) {
      if (!this.activeSystemMetricsPromise) {
        this.activeSystemMetricsPromise = Promise.all([
          this.getContainersMetrics().catch(() => []),
          this.getDiskUsage().catch(() => null),
        ]).then(([freshContainers, freshDisk]) => {
          this.cachedContainers = freshContainers;
          this.cachedDisk = freshDisk;
          this.lastSystemMetricsFetch = Date.now();
          this.activeSystemMetricsPromise = null;
          return [freshContainers, freshDisk] as [any[], any | null];
        }).catch((err) => {
          this.logger.error('Erro ao buscar métricas do sistema:', err);
          this.activeSystemMetricsPromise = null;
          return [this.cachedContainers, this.cachedDisk] as [any[], any | null];
        });
      }

      // If it's the very first request, we must wait for it to complete.
      // Subsequent requests will return cached values instantly and update in the background.
      if (this.lastSystemMetricsFetch === 0) {
        const [freshContainers, freshDisk] = await this.activeSystemMetricsPromise;
        containers = freshContainers;
        disk = freshDisk;
      }
    }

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
        hostname: process.env.HOST_MACHINE_NAME || os.hostname(),
      },
      requests: {
        totalRequests: this.metrics.totalRequests,
        statusCodes: { ...this.metrics.statusCodes },
        avgResponseTime: Math.round(this.metrics.avgResponseTime * 100) / 100,
        p95ResponseTime: (() => {
          const times = [...this.metrics.responseTimes].sort((a, b) => a - b);
          return times.length > 0 ? times[Math.floor(times.length * 0.95)] : 0;
        })(),
        p99ResponseTime: (() => {
          const times = [...this.metrics.responseTimes].sort((a, b) => a - b);
          return times.length > 0 ? times[Math.floor(times.length * 0.99)] : 0;
        })(),
        topEndpoints,
        requestsPerMinute: [...this.metrics.requestsPerMinute],
        minuteTimestamps: [...this.metrics.minuteTimestamps],
        recentRequests: [...this.metrics.recentRequests],
      },
      emails: {
        sent: { ...this.emailMetrics.sent },
        failed: { ...this.emailMetrics.failed },
        totalSent: this.emailMetrics.totalSent,
        totalFailed: this.emailMetrics.totalFailed,
      },
      resumes: {
        totalGenerated: this.resumeMetrics.totalGenerated,
        totalFailed: this.resumeMetrics.totalFailed,
        byLanguage: { ...this.resumeMetrics.byLanguage },
        byTemplate: { ...this.resumeMetrics.byTemplate },
        lastGeneratedAt: this.resumeMetrics.lastGeneratedAt,
      },
      billing: {
        checkoutsCreated: this.billingMetrics.checkoutsCreated,
        paymentsApproved: this.billingMetrics.paymentsApproved,
        paymentsFailed: this.billingMetrics.paymentsFailed,
        totalRevenue: this.billingMetrics.totalRevenue,
        couponDeliveries: this.billingMetrics.couponDeliveries,
      },
      kits: { ...this.kitMetrics },
      ai: {
        successCount: this.aiMetrics.successCount,
        errorsCount: this.aiMetrics.errorsCount,
        avgDurationMs:
          this.aiMetrics.successCount > 0
            ? Math.round(
                (this.aiMetrics.durationMs / this.aiMetrics.successCount) *
                  100,
              ) / 100
            : 0,
        byModel: Object.fromEntries(Object.entries(this.aiMetrics.byModel).map(([model, metrics]) => [model, {
          successCount: metrics.successCount,
          errorsCount: metrics.errorsCount,
          avgDurationMs: metrics.successCount > 0 ? Math.round((metrics.durationMs / metrics.successCount) * 100) / 100 : 0,
        }])),
      },
      vps: {
        containers,
        disk,
      },
    };
  }
}
