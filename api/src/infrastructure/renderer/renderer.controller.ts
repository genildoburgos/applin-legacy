import { Body, Controller, Param, Post, Req, UseGuards, Get, Query } from '@nestjs/common';
import {
    ApiBadRequestResponse,
    ApiBearerAuth,
    ApiCreatedResponse,
    ApiForbiddenResponse,
    ApiInternalServerErrorResponse,
    ApiNotFoundResponse,
    ApiOperation,
    ApiParam,
    ApiTooManyRequestsResponse,
    ApiUnauthorizedResponse,
    ApiTags,
} from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import type { Request } from 'express';
import { AuthGuard } from '../../core/auth/guard/auth.guard';
import { ErrorResponseDto } from './dto/error-response.dto';
import { RenderResumePdfDto } from './dto/render-resume-pdf.dto';
import { RenderResumePdfResponseDto } from './dto/render-resume-pdf-response.dto';
import { PdfRendererService } from './services/pdf-renderer.service';
import type { ResumeTemplateId } from './types/pdf-renderer.types';

@ApiTags('renderer')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('renderer')
export class RendererController {
    constructor(
        private readonly pdfRendererService: PdfRendererService,
    ) { }

    @Post('resume/:id/pdf')
    @ApiOperation({
        summary: 'Gerar PDF do currículo',
        description:
            'Renderiza (ou reaproveita, se já estiver atualizado) o PDF do currículo e persiste no S3. O download deve ser feito via /resumes/:id/download-url.',
    })
    @ApiParam({ name: 'id', description: 'Resume id' })
    @ApiCreatedResponse({
        description: 'PDF gerado com sucesso.',
        type: RenderResumePdfResponseDto,
    })
    @ApiBadRequestResponse({
        description: 'Corpo da requisição inválido.',
        type: ErrorResponseDto,
    })
    @ApiUnauthorizedResponse({
        description: 'Não autenticado.',
        type: ErrorResponseDto,
    })
    @ApiForbiddenResponse({
        description: 'Sem permissão para gerar o PDF deste currículo.',
        type: ErrorResponseDto,
    })
    @ApiNotFoundResponse({
        description: 'Perfil de candidato não encontrado.',
        type: ErrorResponseDto,
    })
    @ApiTooManyRequestsResponse({
        description: 'Limite de requisições excedido.',
        type: ErrorResponseDto,
    })
    @ApiInternalServerErrorResponse({
        description: 'Falha interna ao gerar o PDF.',
        type: ErrorResponseDto,
    })
    @Throttle({ default: { limit: 5, ttl: 60000 } })
    async generatePdf(
        @Req() req: Request,
        @Param('id') resumeId: string,
        @Body() dto: RenderResumePdfDto,
    ): Promise<RenderResumePdfResponseDto> {
        const authUser = req.user as { id: string };
        return this.pdfRendererService.generateFromResume(
            resumeId,
            authUser.id,
            dto.templateId,
        );
    }

    @Get('render-png/:id')
    @ApiOperation({ summary: 'Gerar screenshot PNG do currículo no modo Long Strip' })
    @ApiParam({ name: 'id', description: 'Resume id' })
    @Throttle({ default: { limit: 5, ttl: 60000 } })
    async renderPng(
        @Req() req: Request,
        @Param('id') resumeId: string,
        @Query('templateId') templateId?: ResumeTemplateId,
    ): Promise<{ url: string }> {
        const authUser = req.user as { id: string };
        const result = await this.pdfRendererService.generatePngFromResume(
            resumeId,
            authUser.id,
            templateId
        );
        return { url: result.downloadUrl };
    }
}
