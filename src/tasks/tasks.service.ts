import {
  Injectable, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from './schemas/task.schema';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { FilterTaskDto } from './dto/filter-task.dto';
import { ProjectsService } from '../projects/projects.service';

@Injectable()
export class TasksService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
    private projectsService: ProjectsService,
  ) {}

  async create(dto: CreateTaskDto, userId: string): Promise<TaskDocument> {
    const project = await this.projectsService.findOne(dto.projectId, userId);
    this.projectsService.checkMember(project, userId);

    const task = new this.taskModel({
      ...dto,
      projectId: new Types.ObjectId(dto.projectId),
      createdBy: new Types.ObjectId(userId),
      assignedUsers: dto.assignedUsers?.map((id) => new Types.ObjectId(id)) ?? [],
      parentTaskId: dto.parentTaskId ? new Types.ObjectId(dto.parentTaskId) : null,
      geo: dto.geo ? { type: 'Point', coordinates: dto.geo.coordinates } : null,
    });
    return task.save();
  }

  async findAll(projectId: string, userId: string, filter: FilterTaskDto): Promise<TaskDocument[]> {
    const project = await this.projectsService.findOne(projectId, userId);
    this.projectsService.checkMember(project, userId);

    const query: any = { projectId: new Types.ObjectId(projectId) };

    if (filter.status) query.status = filter.status;
    if (filter.priority) query.priority = filter.priority;
    if (filter.tag) query.tags = filter.tag;

    if (filter.search) query.$text = { $search: filter.search };

    if (filter.lat && filter.lng && filter.radius) {
      query.geo = {
        $near: {
          $geometry: { type: 'Point', coordinates: [filter.lng, filter.lat] },
          $maxDistance: filter.radius,
        },
      };
    }

    const sort: any = {};
    if (filter.sortBy) {
      sort[filter.sortBy] = filter.sortOrder === 'desc' ? -1 : 1;
    }

    return this.taskModel
      .find(query)
      .sort(sort)
      .populate('createdBy', 'full_name email')
      .populate('assignedUsers', 'full_name email');
  }

  async findOne(id: string, userId: string): Promise<TaskDocument> {
    const task = await this.taskModel
      .findById(id)
      .populate('createdBy', 'full_name email')
      .populate('assignedUsers', 'full_name email')
      .populate('parentTaskId');

    if (!task) throw new NotFoundException('Task not found');

    const project = await this.projectsService.findOne(
      task.projectId.toString(), userId,
    );
    this.projectsService.checkMember(project, userId);

    return task;
  }

  async update(id: string, dto: UpdateTaskDto, userId: string): Promise<TaskDocument> {
    const task = await this.taskModel.findById(id);
    if (!task) throw new NotFoundException('Task not found');

    if (task.createdBy.toString() !== userId) {
      throw new ForbiddenException('Only task creator can edit it');
    }

    Object.assign(task, {
      ...dto,
      geo: dto.geo ? { type: 'Point', coordinates: dto.geo.coordinates } : task.geo,
    });

    return task.save();
  }

  async remove(id: string, userId: string): Promise<void> {
    const task = await this.taskModel.findById(id);
    if (!task) throw new NotFoundException('Task not found');

    if (task.createdBy.toString() !== userId) {
      throw new ForbiddenException('Only task creator can delete it');
    }

    await this.taskModel.deleteMany({ parentTaskId: task._id });
    await task.deleteOne();
  }

  async getSubTasks(taskId: string, userId: string): Promise<TaskDocument[]> {
    const task = await this.findOne(taskId, userId);
    return this.taskModel.find({ parentTaskId: task._id });
  }

  async getProjectStats(projectId: string, userId: string) {
    const project = await this.projectsService.findOne(projectId, userId);
    this.projectsService.checkMember(project, userId);

    return this.taskModel.aggregate([
      { $match: { projectId: new Types.ObjectId(projectId) } },
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          tasks: { $push: '$name' },
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: '$count' },
          byStatus: {
            $push: { status: '$_id', count: '$count' },
          },
        },
      },
      {
        $project: { _id: 0, total: 1, byStatus: 1 },
      },
    ]);
  }
}