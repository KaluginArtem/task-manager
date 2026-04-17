import { Module } from '@nestjs/common';
import { ProjectsService } from './projects.service';
import { ProjectController } from './projects.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Project, ProjectSchema } from './schemas/project.schema';

@Module({
    imports: [MongooseModule.forFeature([{ name: Project.name, schema: ProjectSchema}])],
    providers: [ProjectsService],
    controllers: [ProjectController],
    exports: [ProjectsService],
})
export class ProjectsModule {}
