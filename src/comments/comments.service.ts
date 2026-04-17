import {
  Injectable, NotFoundException, ForbiddenException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Comment, CommentDocument } from './schemas/comment.schema';
import { CreateCommentDto } from './dto/create-comment.dto';
import { UpdateCommentDto } from './dto/update-comment.dto';
import { TasksService } from '../tasks/tasks.service';

@Injectable()
export class CommentsService {
    constructor(
        @InjectModel(Comment.name) private commentModel: Model<CommentDocument>,
        private tasksService: TasksService
    ) {}

    async create(
        taskId: string,
        dto: CreateCommentDto,
        userId: string,
    ) {
        await this.tasksService.findOne(taskId, userId);

        const comment = new this.commentModel({
            text: dto.text,
            taskId:  new Types.ObjectId(taskId),
            createdBy: new Types.ObjectId(userId),
        });

        return (await comment.save()).populate('createdBy', 'full_name email');
    }

    async findAll(taskId: string, userId: string): Promise<CommentDocument[]> {
        await this.tasksService.findOne(taskId, userId);
        return this.commentModel
            .find({ taskId: new Types.ObjectId(taskId)})
            .populate('createdBy', 'full_name email')
            .sort({createdAt: 1})
    }

    async update(id: string, dto: UpdateCommentDto, userId: string): Promise<CommentDocument> {
        const comment = await this.commentModel.findById(id);
        if(!comment) throw new NotFoundException('Comment not found');

        if(comment.createdBy.toString() !== userId) {
            throw new ForbiddenException('Only comment author can edit it');
        }

        comment.text = dto.text;
        return (await comment.save()).populate('createdBy', 'full_name email');
    }

    async remove(id: string, userId: string): Promise<void> {
        const comment = await this.commentModel.findById(id);
        if(!comment) throw new NotFoundException('Comment not found');

        if(comment.createdBy.toString() !== userId) {
            throw new ForbiddenException('Only comment author can delete it');
        }

        await comment.deleteOne();
    }
}