import { Module } from '@nestjs/common';
import { TagsController } from './tags.controller';
import { TagsService } from './tags.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Task, TaskSchema } from 'src/tasks/schemas/task.schema';

@Module({
    imports: [MongooseModule.forFeature([{ name: Task.name, schema: TaskSchema}])],
    providers: [TagsService],
    controllers: [TagsController],
})
export class TagsModule {}
