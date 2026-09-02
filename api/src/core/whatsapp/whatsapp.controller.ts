import {
  Body,
  Controller,
  Headers,
  HttpCode,
  Param,
  Post,
  UnauthorizedException,
} from "@nestjs/common";
import {
  ApiBody,
  ApiHeader,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from "@nestjs/swagger";
import { SkipThrottle } from "@nestjs/throttler";
import { EvolutionWebhookNormalizer } from "../../infrastructure/whatsapp/evolution/evolution-webhook.normalizer";
import { WhatsappWebhookService } from "./whatsapp-webhook.service";

@ApiTags("whatsapp")
@Controller("integrations/whatsapp/evolution")
export class WhatsappController {
  constructor(
    private readonly webhook: WhatsappWebhookService,
    private readonly normalizer: EvolutionWebhookNormalizer,
  ) {}
  @Post("webhook")
  @Post("webhook/:event")
  @SkipThrottle()
  @HttpCode(202)
  @ApiOperation({ summary: "Recebe eventos de webhook da Evolution API" })
  @ApiHeader({
    name: "x-evolution-webhook-secret",
    required: false,
    description:
      "Secret configurado em WHATSAPP_WEBHOOK_SECRET. Alternativamente, use Authorization: Bearer <secret>.",
  })
  @ApiBody({
    schema: {
      type: "object",
      required: ["event", "instance", "data"],
      properties: {
        event: { type: "string", example: "MESSAGES_UPSERT" },
        instance: { type: "string", example: "applin" },
        data: {
          type: "object",
          properties: {
            key: {
              type: "object",
              properties: {
                remoteJid: {
                  type: "string",
                  example: "5587991313696@s.whatsapp.net",
                },
                fromMe: { type: "boolean", example: false },
                id: { type: "string", example: "3EB0A438C129EFFE67A62B" },
              },
            },
            pushName: { type: "string", example: "Teste Postman" },
            message: {
              type: "object",
              properties: {
                conversation: {
                  type: "string",
                  example: "Olá, teste via webhook",
                },
              },
            },
          },
        },
      },
    },
  })
  @ApiResponse({ status: 202, description: "Evento aceito para processamento" })
  @ApiResponse({
    status: 401,
    description: "Secret do webhook inválido ou ausente",
  })
  @ApiResponse({
    status: 500,
    description: "Falha ao persistir ou processar o evento",
  })
  async receive(
    @Body() payload: unknown,
    @Param("event") event: string | undefined,
    @Headers("x-evolution-webhook-secret") secret: string | undefined,
    @Headers("authorization") authorization: string | undefined,
  ) {
    const webhookSecret =
      secret ??
      (authorization?.startsWith("Bearer ")
        ? authorization.slice(7)
        : undefined);
    try {
      return await this.webhook.receive(
        this.normalizer.normalize(payload, event),
        webhookSecret,
      );
    } catch (error) {
      if (
        error instanceof Error &&
        error.message === "WHATSAPP_WEBHOOK_UNAUTHORIZED"
      )
        throw new UnauthorizedException();
      throw error;
    }
  }
}
