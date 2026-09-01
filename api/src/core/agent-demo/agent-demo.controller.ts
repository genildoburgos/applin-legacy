import { Body, Controller, NotFoundException, Post } from '@nestjs/common';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { AgentDemoService } from './agent-demo.service';
import { AskAgentDto } from './dto/ask-agent.dto';
import { AgentResponseDto } from './dto/agent-response.dto';

@ApiTags('agent-demo')
@Controller('agent-demo')
export class AgentDemoController {
  constructor(private readonly agentDemoService: AgentDemoService) {}

  @Post('ask')
  @ApiOperation({
    summary: 'Envia uma mensagem ao agente de demonstração (classificação, ação e resposta).',
  })
  @ApiResponse({
    status: 201,
    description: 'Resposta do agente gerada com sucesso.',
    type: AgentResponseDto,
  })
  async ask(@Body() dto: AskAgentDto): Promise<AgentResponseDto> {
    if (process.env.NODE_ENV === 'production' && process.env.AGENT_DEMO_ENABLED !== 'true') {
      throw new NotFoundException();
    }
    return this.agentDemoService.ask(dto.question, dto.conversationId);
  }
}
