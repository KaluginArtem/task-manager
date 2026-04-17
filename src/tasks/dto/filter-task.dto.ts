import { IsOptional, IsEnum, IsString, IsMongoId, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';
import { TaskStatus, TaskPriority } from '../schemas/task.schema';

export class FilterTaskDto {
  @IsEnum(TaskStatus)
  @IsOptional()
  status?: TaskStatus;

  @IsEnum(TaskPriority)
  @IsOptional()
  priority?: TaskPriority;

  @IsString()
  @IsOptional()
  tag?: string;

  @IsString()
  @IsOptional()
  search?: string;

  @IsString()
  @IsOptional()
  sortBy?: 'deadline' | 'priority' | 'createdAt';

  @IsString()
  @IsOptional()
  sortOrder?: 'asc' | 'desc';

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  lng?: number;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  lat?: number;

  @IsNumber()
  @Type(() => Number)
  @IsOptional()
  radius?: number; 
}