import {
  Controller, Get, Post, Put, Delete, Patch,
  Body, Param, UseGuards, Request,
} from '@nestjs/common';
import {
  ApiTags, ApiOperation, ApiResponse,
  ApiBearerAuth, ApiParam,
} from '@nestjs/swagger';
import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@ApiTags('projects')
@ApiBearerAuth('JWT')
@UseGuards(JwtAuthGuard)
@Controller('projects')
export class ProjectController {
    constructor(private projectsService: ProjectsService) {}

    @Post()
    @ApiOperation({ summary: 'Create project' })
    @ApiResponse({ status: 201, description: 'Project created' })
    create(@Body() dto: CreateProjectDto, @Request() req) {
        return this.projectsService.create(dto, req.user.id);
    }

    @Get()
    @ApiOperation({ summary: 'Get all users projects' })
    findAll(@Request() req) {
        return this.projectsService.findAll(req.user.id);
    }

    @Get(':id')
    @ApiOperation({ summary: 'Get project by ID' })
    @ApiResponse({ status: 404, description: 'Project wasnt found' })
    findOne(@Param('id') id: string, @Request() req) {
        return this.projectsService.findOne(id, req.user.id);
    }

    @Put(':id')
    @ApiOperation({ summary: 'Update project' })
    @ApiResponse({ status: 403, description: 'Dont have rights' })
    update(@Param('id') id: string, @Body() dto: UpdateProjectDto, @Request() req) {
        return this.projectsService.update(id, dto, req.user.id);
    }

    @Delete(':id')
    @ApiOperation({ summary: 'Delete project' })
    remove(@Param('id') id: string, @Request() req) {
        return this.projectsService.remove(id, req.user.id);
    }

    @Patch(':id/members/memberId')
    @ApiOperation({ summary: 'Add project member' })
    @ApiParam({ name: 'memberId', description: 'User ID' })
    addMember(@Param('id') id: string, @Param('memberId') memberId: string, @Request() req) {
        return this.projectsService.addMember(id, memberId, req.user.id);
    }

    @Delete(':id/members/memberId')
    @ApiOperation({ summary: 'Remove project member' })
    removeMember(@Param('id') id: string, @Param('memberId') memberId: string, @Request() req) {
        return this.projectsService.removeMember(id, memberId, req.user.id);
    }
}