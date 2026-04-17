import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose'
import { Document, Types } from 'mongoose'

export type UserDocument = User & Document & { _id: Types.ObjectId};

@Schema({
    timestamps:true,
    toJSON: {virtuals: true},
    toObject: { virtuals: true},
})
export class User {
    @Prop({required: true})
    full_name: string;

    @Prop({required: true, unique: true, index: true})
    email: string;

    @Prop({required: true})
    passwordHash: string;
}

export const UserSchema = SchemaFactory.createForClass(User);