import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProjectsModule } from './projects/projects.module';
import { TasksModule } from './tasks/tasks.module';
import { CommentsModule } from './comments/comments.module';
import { TagsModule } from './tags/tags.module';

import { ConfigModule, ConfigService} from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose'; 

@Module({
  imports: [ConfigModule.forRoot({isGlobal: true}),
            MongooseModule.forRootAsync({
              imports: [ConfigModule],
              useFactory: (configService: ConfigService) => ({
                uri: configService.get<string>('MONGODB_URI'),
              }),
              inject: [ConfigService],
            }),
            AuthModule, 
            UsersModule, 
            ProjectsModule, 
            TasksModule, 
            CommentsModule, 
            TagsModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
