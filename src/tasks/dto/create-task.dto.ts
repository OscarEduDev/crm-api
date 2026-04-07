import { Type } from 'class-transformer';
import { IsString, IsBoolean, IsOptional, IsNumber } from 'class-validator';

export class CreateTaskDto {
    @IsOptional()
    @IsString()
    title?: string;

    @IsOptional()
    @IsBoolean()
    completed?: boolean;

    @IsNumber()
    @Type(() => Number)
    user_id: number;
}