import { Module } from '@nestjs/common';
import { CommentsController } from './comments.controller';
import { CommentsService } from './comments.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Comment, CommentSchema } from './schemas/comment.schema';
import { TasksModule } from 'src/tasks/tasks.module';

@Module({
    imports: [MongooseModule.forFeature([{ name: Comment.name, schema: CommentSchema}]), TasksModule],
    providers: [CommentsService],
    controllers: [CommentsController],
})
export class CommentsModule {}
