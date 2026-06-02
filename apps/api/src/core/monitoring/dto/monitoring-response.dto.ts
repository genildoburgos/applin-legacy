import { ApiProperty } from '@nestjs/swagger';

class ProcessMemoryDto {
  @ApiProperty({ description: 'Resident Set Size em bytes' })
  rss: number;

  @ApiProperty({ description: 'Heap total alocado em bytes' })
  heapTotal: number;

  @ApiProperty({ description: 'Heap em uso em bytes' })
  heapUsed: number;

  @ApiProperty({ description: 'Percentual do heap em uso' })
  heapUsedPercent: number;

  @ApiProperty({ description: 'Memória externa (C++ objects) em bytes' })
  external: number;
}

class SystemMetricsDto {
  @ApiProperty({ description: 'Uptime do processo em segundos' })
  uptime: number;

  @ApiProperty({ description: 'Uso médio de CPU (%)' })
  cpuUsage: number;

  @ApiProperty({ description: 'Número de cores de CPU' })
  cpuCores: number;

  @ApiProperty({ description: 'Load average [1min, 5min, 15min]', type: [Number] })
  loadAvg: number[];

  @ApiProperty({ description: 'Memória total do sistema em bytes' })
  memoryTotal: number;

  @ApiProperty({ description: 'Memória livre do sistema em bytes' })
  memoryFree: number;

  @ApiProperty({ description: 'Memória em uso do sistema em bytes' })
  memoryUsed: number;

  @ApiProperty({ description: 'Percentual de memória em uso' })
  memoryUsedPercent: number;

  @ApiProperty({ description: 'Métricas de memória do processo Node.js' })
  processMemory: ProcessMemoryDto;

  @ApiProperty({ description: 'Plataforma do SO' })
  platform: string;

  @ApiProperty({ description: 'Arquitetura do processador' })
  arch: string;

  @ApiProperty({ description: 'Versão do Node.js' })
  nodeVersion: string;
}

class EndpointCountDto {
  @ApiProperty({ description: 'Caminho do endpoint' })
  path: string;

  @ApiProperty({ description: 'Número de requisições' })
  count: number;
}

class RequestMetricsDto {
  @ApiProperty({ description: 'Total de requisições desde o boot' })
  totalRequests: number;

  @ApiProperty({ description: 'Contagem por código de status HTTP' })
  statusCodes: Record<string, number>;

  @ApiProperty({ description: 'Tempo médio de resposta em ms' })
  avgResponseTime: number;

  @ApiProperty({ description: 'Latência do 95º percentil em ms' })
  p95ResponseTime: number;

  @ApiProperty({ description: 'Latência do 99º percentil em ms' })
  p99ResponseTime: number;

  @ApiProperty({ description: 'Top endpoints mais acessados', type: [EndpointCountDto] })
  topEndpoints: EndpointCountDto[];

  @ApiProperty({ description: 'Requisições por minuto (últimos 60 min)', type: [Number] })
  requestsPerMinute: number[];

  @ApiProperty({ description: 'Timestamps correspondentes ao RPM', type: [Number] })
  minuteTimestamps: number[];
}

class EmailMetricsDto {
  @ApiProperty({ description: 'Contagem de e-mails enviados com sucesso por tipo' })
  sent: Record<string, number>;

  @ApiProperty({ description: 'Contagem de falhas de envio por tipo' })
  failed: Record<string, number>;

  @ApiProperty({ description: 'Total de e-mails enviados com sucesso' })
  totalSent: number;

  @ApiProperty({ description: 'Total de falhas no envio de e-mails' })
  totalFailed: number;
}

class ResumeMetricsDto {
  @ApiProperty({ description: 'Total de currículos gerados' })
  totalGenerated: number;

  @ApiProperty({ description: 'Total de falhas na geração de currículos' })
  totalFailed: number;

  @ApiProperty({ description: 'Contagem de currículos gerados por idioma' })
  byLanguage: Record<string, number>;

  @ApiProperty({ description: 'Contagem de currículos gerados por template' })
  byTemplate: Record<string, number>;
}

class BillingMetricsDto {
  @ApiProperty({ description: 'Total de checkouts criados' })
  checkoutsCreated: number;

  @ApiProperty({ description: 'Total de pagamentos aprovados' })
  paymentsApproved: number;

  @ApiProperty({ description: 'Total de pagamentos que falharam' })
  paymentsFailed: number;

  @ApiProperty({ description: 'Receita total em centavos (in-memory, desde último restart)' })
  totalRevenue: number;
}

class AiMetricsDto {
  @ApiProperty({ description: 'Total de requisições de IA bem-sucedidas' })
  successCount: number;

  @ApiProperty({ description: 'Total de falhas de requisições de IA' })
  errorsCount: number;

  @ApiProperty({ description: 'Tempo médio de resposta da IA em ms' })
  avgDurationMs: number;
}

export class MonitoringResponseDto {
  @ApiProperty({ description: 'Métricas do sistema' })
  system: SystemMetricsDto;

  @ApiProperty({ description: 'Métricas de requisições HTTP' })
  requests: RequestMetricsDto;

  @ApiProperty({ description: 'Métricas de envio de e-mails transacionais (Micro SaaS)' })
  emails: EmailMetricsDto;

  @ApiProperty({ description: 'Métricas de currículos gerados' })
  resumes: ResumeMetricsDto;

  @ApiProperty({ description: 'Métricas de billing/pagamentos' })
  billing: BillingMetricsDto;

  @ApiProperty({ description: 'Métricas de consumo de inteligência artificial' })
  ai: AiMetricsDto;
}

