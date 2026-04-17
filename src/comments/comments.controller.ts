import {
  Controller, Get, Post, Put, Delete,
  Body, Param, UseGuards, Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CommentsService } from './comments.service';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('comments')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('tasks/:taskId/comments')
export class CommentsController {
    constructor(private commentsService: CommentsService) {}

    @Post()
    @ApiOperation({ summary: 'Add task comment' })
    create(@Param('taskId') taskId: string, @Body() dto: CreateCommentDto, @Request() req) {
        return this.commentsService.create(taskId, dto, req.user.id);
    }

    @Get()
    @ApiOperation({ summary: 'Get all task comments' })
    findAll(@Param('taskId') taskId: string, @Request() req) {
        return this.commentsService.findAll(taskId, req.user.id);
    }

    @Put(':id')
     @ApiOperation({ summary: 'Update comment' })
    update(@Param('id') id: string, @Body() dto: UpdateCommentDto, @Request() req) {
        return this.commentsService.update(id, dto, req.user.id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Remove comment' })
    remove(@Param('id') id: string, @Request() req) {
        return this.commentsService.remove(id, req.user.id);
    }
}