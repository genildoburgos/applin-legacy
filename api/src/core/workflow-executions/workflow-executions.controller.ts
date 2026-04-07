import {
  Body,
  Controller,
  ForbiddenException,
  Get,
  Headers,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { CreateWorkflowExecutionDto } from './dto/create-workflow-execution.dto';
import { WorkflowCallbackDto } from './dto/workflow-callback.dto';
import { WorkflowExecutionsService } from './workflow-executions.service';

@ApiTags('workflow-executions')
@Controller('workflow-executions')
export class WorkflowExecutionsController {
  constructor(
    private readonly workflowExecutionsService: WorkflowExecutionsService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Create workflow execution tracking entry' })
  @ApiResponse({ status: 201, description: 'Workflow execution created' })
  create(@Body() dto: CreateWorkflowExecutionDto) {
    return this.workflowExecutionsService.create(dto);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get workflow execution by id' })
  @ApiParam({ name: 'id' })
  @ApiResponse({ status: 200, description: 'Workflow execution loaded' })
  findOne(@Param('id') id: string) {
    return this.workflowExecutionsService.findOne(id);
  }

  @Get()
  @ApiOperation({ summary: 'List workflow executions by candidate id' })
  @ApiQuery({ name: 'candidateId', required: true })
  @ApiResponse({ status: 200, description: 'Workflow execution list loaded' })
  findByCandidateId(@Query('candidateId') candidateId: string) {
    return this.workflowExecutionsService.findByCandidateId(candidateId);
  }

  @Post('callback')
  @ApiOperation({ summary: 'Receive callback updates from n8n' })
  @ApiResponse({ status: 200, description: 'Callback processed' })
  callback(
    @Headers('x-workflow-token') token: string | undefined,
    @Body() dto: WorkflowCallbackDto,
  ) {
    const expectedToken = process.env.N8N_CALLBACK_TOKEN;
    if (expectedToken && token !== expectedToken) {
      throw new ForbiddenException('Invalid callback token');
    }
    return this.workflowExecutionsService.upsertFromCallback(dto);
  }
}
