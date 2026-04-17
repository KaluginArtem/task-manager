import {
  Controller, Get, Post, Put, Delete,
  Body, Param, Query, UseGuards, Request,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiQuery,
} from '@nestjs/swagger';
import { TasksService } from './tasks.service';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('tasks')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId/tasks')
export class TasksController {
  constructor(private tasksService: TasksService) {}

  @Post()
  @ApiOperation({ summary: 'Create project task' })
  @ApiResponse({ status: 201, description: 'Task created' })
  create(
    @Param('projectId') projectId: string,
    @Body() dto: CreateTaskDto,
    @Request() req,
  ) {
    return this.tasksService.create({ ...dto, projectId }, req.user.id);
  }

  @Get()
  @ApiOperation({ summary: 'Get filtered project tasks ' })
  @ApiQuery({ name: 'status', required: false })
  @ApiQuery({ name: 'priority', required: false })
  @ApiQuery({ name: 'tag', required: false })
  @ApiQuery({ name: 'search', required: false, description: 'Text search' })
  @ApiQuery({ name: 'lat', required: false, description: 'Latitude for geo search' })
  @ApiQuery({ name: 'lng', required: false, description: 'Longtitude for geo search' })
  @ApiQuery({ name: 'radius', required: false, description: 'Radius in m' })
  findAll(
    @Param('projectId') projectId: string,
    @Query() filter: FilterTaskDto,
    @Request() req,
  ) {
    return this.tasksService.findAll(projectId, req.user.id, filter);
  }

  @Get('stats')
  @ApiOperation({ summary: 'Project tasks statistics' })
  getStats(@Param('projectId') projectId: string, @Request() req) {
    return this.tasksService.getProjectStats(projectId, req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get task by ID' })
  findOne(@Param('id') id: string, @Request() req) {
    return this.tasksService.findOne(id, req.user.id);
  }

  @Put(':id')
  @ApiOperation({ summary: 'Update task' })
  update(@Param('id') id: string, @Body() dto: UpdateTaskDto, @Request() req) {
    return this.tasksService.update(id, dto, req.user.id);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Remove task and all subtasks' })
  remove(@Param('id') id: string, @Request() req) {
    return this.tasksService.remove(id, req.user.id);
  }

  @Get(':id/subtasks')
  @ApiOperation({ summary: 'Get subtasks' })
  getSubTasks(@Param('id') id: string, @Request() req) {
    return this.tasksService.getSubTasks(id, req.user.id);
  }
}