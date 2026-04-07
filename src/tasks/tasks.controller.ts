import { Controller, Get, Post, Body, Patch, Param, Delete, Put, UseGuards, ClassSerializerInterceptor, UseInterceptors, ParseIntPipe } from '@nestjs/common';
import { TasksService } from './tasks.service';
import { Task } from './entities/task.entity';
import { instanceToPlain } from 'class-transformer';
import { AuthGuard } from 'src/auth/guards/auth.guard';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Controller('tasks')
@UseInterceptors(ClassSerializerInterceptor) 
export class TasksController {
  constructor(private readonly tasksService: TasksService) {}

  @UseGuards(AuthGuard)
  @Post()
  create(@Body() createTaskDto: CreateTaskDto) {
    return this.tasksService.create(createTaskDto);
  }

  @UseGuards(AuthGuard)
  @Get()
  async findAll(): Promise<Task[]> {
    const tasks = await this.tasksService.findAll();
    return instanceToPlain(tasks) as Task[];
  }

  @Get(':id')
  async getUserById(@Param('id', ParseIntPipe) id: number): Promise<Task> {
    return this.tasksService.findOne(id);
  }

  @UseGuards(AuthGuard)
  @Put(':id')
  update(@Param('id') id: string, @Body() updateTaskDto: UpdateTaskDto) {
    return this.tasksService.update(+id, updateTaskDto);
  }

  @UseGuards(AuthGuard)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.tasksService.remove(+id);
  }
}
