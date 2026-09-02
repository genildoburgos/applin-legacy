import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { EvolutionSendTextInput } from './evolution.types';
import { WhatsappProvider } from '../../../core/whatsapp/interfaces/whatsapp-provider';
import { EvolutionSandboxStore } from './evolution-sandbox.store';

@Injectable()
export class EvolutionClientService implements WhatsappProvider {
  private readonly logger = new Logger(EvolutionClientService.name);

  constructor(private readonly sandbox: EvolutionSandboxStore) {}

  async sendText(instance: string, number: string, text: string): Promise<unknown>;
  async sendText(input: EvolutionSendTextInput): Promise<unknown>;
  async sendText(instanceOrInput: string | EvolutionSendTextInput, number?: string, text?: string): Promise<unknown> {
    const input = typeof instanceOrInput === 'string'
      ? { instance: instanceOrInput, number: number!, text: text! }
      : instanceOrInput;

    if (process.env.WHATSAPP_SANDBOX_ENABLED === 'true') {
      await this.sandbox.appendOutgoing({
        instance: input.instance,
        number: input.number,
        text: input.text,
      });
      return { sandbox: true, status: 'PENDING' };
    }

    const instance = encodeURIComponent(input.instance);
    return this.request(`/message/sendText/${instance}`, {
      method: 'POST',
      body: JSON.stringify({ number: input.number, text: input.text, delay: input.delay ?? 0 }),
    });
  }

  private async request(path: string, init: RequestInit): Promise<unknown> {
    const baseUrl = (process.env.EVOLUTION_API_URL ?? 'http://evolution-api:8080').replace(/\/$/, '');
    const apiKey = process.env.EVOLUTION_API_KEY ?? process.env.AUTHENTICATION_API_KEY;
    if (!apiKey) throw new ServiceUnavailableException('Evolution API não configurada');
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs());
    try {
      const response = await fetch(`${baseUrl}${path}`, { ...init, signal: controller.signal, headers: { 'Content-Type': 'application/json', apikey: apiKey, ...(init.headers ?? {}) } });
      const body = await response.text();
      let parsed: unknown = body;
      try { parsed = body ? JSON.parse(body) : undefined; } catch { /* resposta não-JSON */ }
      if (!response.ok) { this.logger.warn(`Evolution API respondeu ${response.status} em ${path}`); throw new ServiceUnavailableException('Evolution API rejeitou a requisição'); }
      return parsed;
    } catch (error) {
      if (error instanceof ServiceUnavailableException) throw error;
      this.logger.error(`Falha ao chamar Evolution API em ${path}`);
      throw new ServiceUnavailableException('Evolution API indisponível');
    } finally { clearTimeout(timeout); }
  }

  private timeoutMs(): number { const value = Number.parseInt(process.env.EVOLUTION_API_TIMEOUT_MS ?? '5000', 10); return Number.isFinite(value) && value > 0 ? value : 5000; }
}
