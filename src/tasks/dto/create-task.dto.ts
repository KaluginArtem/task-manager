import {
  IsString, IsOptional, IsDateString, IsArray, IsMongoId, IsEnum, ValidateNested, IsNumber
} from 'class-validator';
import { Type } from 'class-transformer';
import { TaskStatus, TaskPriority } from '../schemas/task.schema';

class GeoPointDto {
  @IsNumber({}, { each: true })
  coordinates: number[];
}

export class CreateTaskDto {
  @IsString()
  name: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  tags?: string[];

  @IsDateString()
  @IsOptional()
  deadline?: string;

  @IsMongoId()
  projectId: string;

  @IsArray()
  @IsMongoId({ each: true })
  @IsOptional()
  assignedUsers?: string[];

  @IsMongoId()
  @IsOptional()
  parentTaskId?: string;

  @ValidateNested()
  @Type(() => GeoPointDto)
  @IsOptional()
  geo?: GeoPointDto;
}