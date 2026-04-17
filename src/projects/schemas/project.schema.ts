import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProjectDocument = Project & Document;

@Schema({timestamps: true})
export class Project {
    @Prop({required: true})
    name: string;

    @Prop()
    description: string;

    @Prop({type: Date})
    deadline: Date;

    @Prop({type:Types.ObjectId, ref: 'User', required: true})
    createdBy: Types.ObjectId;

    @Prop({type: [{type: Types.ObjectId, ref: 'User'}], default: []})
    assignedUsers: Types.ObjectId[];
}

export const ProjectSchema = SchemaFactory.createForClass(Project);