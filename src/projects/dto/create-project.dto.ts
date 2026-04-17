import { IsString, IsOptional, IsDateString, IsArray, IsMongoId } from 'class-validator';

export class CreateProjectDto {
    @IsString()
    name: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsDateString()
    @IsOptional()
    deadline?: string;

    @IsArray()
    @IsMongoId({each: true})
    @IsOptional()
    assignedUsers?: string[];
}