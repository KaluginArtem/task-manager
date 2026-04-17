import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type TaskDocument = Task & Document;

export enum TaskStatus {
    TODO = "todo",
    IN_PROGRESS = "in_progress",
    TESTING = "testing",
    DONE = "done",
}

export enum TaskPriority {
    LOW = "low",
    MEDIUM = "medium",
    HIGH = "high",
    CRITICAL = "critical",
}

class GeoJSON {
    @Prop({type: String, enum: ['Point'], default: 'Point'})
    type: string;

    @Prop({type: [Number]})
    coordinates: Number[];
}

@Schema({timestamps: true})
export class Task {
    @Prop({required: true})
    name: string;

    @Prop()
    description: string;

    @Prop({type: String, enum: TaskStatus, default: TaskStatus.TODO})
    status: TaskStatus;

    @Prop({type: String, enum: TaskPriority, default: TaskPriority.MEDIUM})
    priority: TaskPriority;

    @Prop({type: [String], default: []})
    tags: string[];

    @Prop({type: Date})
    deadline: Date;

    @Prop({type: Types.ObjectId, ref: 'Project', required: true, index: true})
    projectId: Types.ObjectId;

    @Prop({type: Types.ObjectId, ref: 'User', required: true})
    createdBy: Types.ObjectId;

    @Prop({type: [{type: Types.ObjectId, ref: 'User'}], default: [] })
    assignedUsers: Types.ObjectId[];

    @Prop({type: Types.ObjectId, ref: 'Task', default: null})
    parentTaskId: Types.ObjectId | null;

    @Prop({type: GeoJSON, default: null})
    geo: GeoJSON | null;
}

export const TaskSchema = SchemaFactory.createForClass(Task);

TaskSchema.index({name: 'text', description: 'text'});
TaskSchema.index({geo: '2dsphere'});
TaskSchema.index({projectId: 1, status: 1});
TaskSchema.index({deadline: 1});