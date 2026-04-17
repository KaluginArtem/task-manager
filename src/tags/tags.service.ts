import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Task, TaskDocument } from '../tasks/schemas/task.schema';

@Injectable()
export class TagsService {
  constructor(
    @InjectModel(Task.name) private taskModel: Model<TaskDocument>,
  ) {}

  async findAllByProject(projectId: string): Promise<string[]> {
    const result = await this.taskModel.aggregate([
      { $match: { projectId: new Types.ObjectId(projectId) } },
      { $unwind: '$tags' },
      { $group: { _id: '$tags' } },
      { $sort: { _id: 1 } },
      { $project: { _id: 0, tag: '$_id' } },
    ]);

    return result.map((r) => r.tag);
  }

  async addTag(taskId: string, tag: string): Promise<TaskDocument | null> {
    return this.taskModel.findByIdAndUpdate(
      taskId,
      { $addToSet: { tags: tag.toLowerCase().trim() } }, // $addToSet — без дублей
      { new: true },
    );
  }

  async removeTag(taskId: string, tag: string): Promise<TaskDocument | null>{
    return this.taskModel.findByIdAndUpdate(
      taskId,
      { $pull: { tags: tag.toLowerCase().trim() } },
      { new: true },
    );
  }

  async findTasksByTag(projectId: string, tag: string): Promise<TaskDocument[]> {
    return this.taskModel
      .find({
        projectId: new Types.ObjectId(projectId),
        tags: tag.toLowerCase().trim(),
      })
      .populate('createdBy', 'full_name email')
      .populate('assignedUsers', 'full_name email');
  }

  async getTagStats(projectId: string) {
    return this.taskModel.aggregate([
      { $match: { projectId: new Types.ObjectId(projectId) } },
      { $unwind: '$tags' },
      {
        $group: {
          _id: '$tags',
          count: { $sum: 1 },
          taskIds: { $push: '$_id' },
        },
      },
      { $sort: { count: -1 } },
      {
        $project: {
          _id: 0,
          tag: '$_id',
          count: 1,
          taskIds: 1,
        },
      },
    ]);
  }
}