import { Injectable, NotFoundException } from '@nestjs/common';
import { Raw, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';

import { Task } from './entities/task.entity';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';

@Injectable()
export class TasksService {

  constructor(
    @InjectRepository(Task)
    private taskRespository: Repository<Task>
  ) {
  }
  
  async create(createTaskDto: CreateTaskDto) {
    const task = this.taskRespository.create(createTaskDto);
    const saved = await this.taskRespository.save(task);
    return this.findOne(saved.id);
  }

  async update(id: number, updateTaskDto: UpdateTaskDto) {
    const task = await this.findOne(id);
    Object.assign(task, updateTaskDto);
    return this.taskRespository.save(task);
  }

  async findOne(id: number): Promise<Task> {
    const task = await this.taskRespository.findOne({ where: { id }, relations: ['user'] });
    if (!task) throw new NotFoundException(`Task with id ${id} not found`);
    return task;
  }

  async findAll(): Promise<Task[]> {
    return this.taskRespository.find({
      where: { deleted_at: Raw((alias) => `${alias} IS NULL`) },
      relations: ['user'],
    });
  }

  async remove(id: number): Promise<Task> {
    const task = await this.taskRespository.findOne({ where: { id }});
    if (!task) throw new NotFoundException(`Task with id ${id} not found`);
    const result = await this.taskRespository.softDelete(id);
    return task;
  }
}
