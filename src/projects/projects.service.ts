import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Project, ProjectDocument } from './schemas/project.schema';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';

@Injectable()
export class ProjectsService {
    constructor (@InjectModel(Project.name) private projectModel: Model<ProjectDocument>) {}

    async create(dto: CreateProjectDto, userId: string): Promise<ProjectDocument> {
        const project = new this.projectModel({
            ...dto,
            createdBy: new Types.ObjectId(userId),
            assignedUsers: [
                new Types.ObjectId(userId),
                ...(dto.assignedUsers?.map((id) => new Types.ObjectId(id)) ?? [])
            ],
        });
        return project.save();
    }

    async findAll(userId: string) {
        return this.projectModel.find({
            assignedUsers: new Types.ObjectId(userId),
        });
    }

    async findOne(id: string, userId: string): Promise<ProjectDocument> {
        const project = await this.projectModel.findById(id);
        if(!project) throw new NotFoundException('Project not found');
        this.checkMember(project, userId);
        return project;
    }

    async update(id: string, dto: UpdateProjectDto, userId: string): Promise<ProjectDocument> {
        const project = await this.projectModel.findById(id);
        if(!project) throw new NotFoundException('Project not found');
        this.checkOwner(project, userId);

        Object.assign(project, dto);
        return project.save();
    }

    async remove(id: string, userId: string): Promise<void> {
        const project = await this.projectModel.findById(id);
        if(!project) throw new NotFoundException('Project not found');
        this.checkOwner(project, userId);
        await project.deleteOne();
    }

    async addMember(projectId: string, memberId: string, userId: string): Promise<ProjectDocument> {
        const project = await this.projectModel.findById(projectId);
        if(!project) throw new NotFoundException('Project not found');
        this.checkOwner(project, userId);

        const memberObjectId = new Types.ObjectId(memberId);
        if(!project.assignedUsers.includes(memberObjectId)) {
            project.assignedUsers.push(memberObjectId);
            await project.save();
        }
        return project;
    }

    async removeMember(projectId: string, memberId: string, userId: string): Promise<ProjectDocument> {
        const project = await this.projectModel.findById(projectId);
        if(!project) throw new NotFoundException('Project not found');
        this.checkOwner(project, userId);

        project.assignedUsers = project.assignedUsers.filter((id) => id.toString() !== memberId,);
        return project.save();
    }

    private checkOwner(project: ProjectDocument, userId: string): void {
        if(project.createdBy.toString() !== userId) throw new ForbiddenException('Only project owner can do this');
    }

    checkMember(project: ProjectDocument, userId: string): void {
        const isMember = project.assignedUsers.some((id) => id.toString() === userId);
        if(!isMember) throw new ForbiddenException('You are not a member of this project');
    }
}