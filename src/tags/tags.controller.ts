import {
  Controller, Get, Post, Delete,
  Param, Body, UseGuards, Request,
} from '@nestjs/common';
import { TagsService } from './tags.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsString } from 'class-validator';

class TagDto {
  @IsString()
  tag: string;
}

@UseGuards(JwtAuthGuard)
@Controller('projects/:projectId')
export class TagsController {
  constructor(private tagsService: TagsService) {}

  @Get('tags')
  findAll(@Param('projectId') projectId: string) {
    return this.tagsService.findAllByProject(projectId);
  }

  @Get('tags/:tag/tasks')
  findTasksByTag(
    @Param('projectId') projectId: string,
    @Param('tag') tag: string,
  ) {
    return this.tagsService.findTasksByTag(projectId, tag);
  }

  @Get('tags/stats')
  getStats(@Param('projectId') projectId: string) {
    return this.tagsService.getTagStats(projectId);
  }

  @Post('tasks/:taskId/tags')
  addTag(@Param('taskId') taskId: string, @Body() dto: TagDto) {
    return this.tagsService.addTag(taskId, dto.tag);
  }

  @Delete('tasks/:taskId/tags/:tag')
  removeTag(@Param('taskId') taskId: string, @Param('tag') tag: string) {
    return this.tagsService.removeTag(taskId, tag);
  }
}