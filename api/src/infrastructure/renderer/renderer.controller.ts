import { Body, Controller, Param, Post, Req, UseGuards } from '@nestjs/common';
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
    ApiConsumes,
    ApiBody,
} from '@nestjs/swagger';
import type { Request } from 'express';
import { AuthGuard } from '../../core/auth/guard/auth.guard';
import { ErrorResponseDto } from './dto/error-response.dto';
import { RenderResumePdfDto } from './dto/render-resume-pdf.dto';
import { RenderResumePdfResponseDto } from './dto/render-resume-pdf-response.dto';
import { PdfRendererService } from './services/pdf-renderer.service';
import { ResumeParserService } from './services/resume-parser.service';
import { ParseTextDto } from './dto/parse-text.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { UseInterceptors, UploadedFile, Get, BadRequestException, Query } from '@nestjs/common';

@ApiTags('renderer')
@ApiBearerAuth('JWT')
@UseGuards(AuthGuard)
@Controller('renderer')
export class RendererController {
    constructor(
        private readonly pdfRendererService: PdfRendererService,
        private readonly resumeParserService: ResumeParserService
    ) { }

    @Post('resume/:id/pdf')
    @ApiOperation({
        summary: 'Gerar PDF do currículo',
        description:
            'Renderiza o currículo com o template suportado, gera o PDF e retorna a URL assinada para download.',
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
            dto.expiresInSeconds,
        );
    }

    @Post('parse-file')
    @ApiOperation({ summary: 'Extrair texto de arquivo PDF ou DOCX' })
    @ApiConsumes('multipart/form-data')
    @ApiBody({
        schema: {
            type: 'object',
            properties: {
                file: {
                    type: 'string',
                    format: 'binary',
                },
            },
        },
    })
    @UseInterceptors(FileInterceptor('file'))
    async parseFile(@UploadedFile() file: Express.Multer.File): Promise<{ text: string }> {
        if (!file) {
            throw new BadRequestException('Nenhum arquivo enviado.');
        }
        const text = await this.resumeParserService.parseFromBuffer(file.buffer, file.mimetype);
        return { text };
    }

    @Post('parse-text')
    @ApiOperation({ summary: 'Extrair/Normalizar texto puro (copiar e colar)' })
    async parseText(@Body() dto: ParseTextDto): Promise<{ text: string }> {
        const text = this.resumeParserService.parseFromText(dto.rawText);
        return { text };
    }

    @Get('render-png/:id')
    @ApiOperation({ summary: 'Gerar screenshot PNG do currículo no modo Long Strip' })
    @ApiParam({ name: 'id', description: 'Resume id' })
    async renderPng(
        @Req() req: Request,
        @Param('id') resumeId: string,
        @Query('templateId') templateId?: any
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
