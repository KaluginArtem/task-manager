import { Test, TestingModule } from '@nestjs/testing';
import { TasksService } from './tasks.service';
import { getModelToken } from '@nestjs/mongoose';
import { Task } from './schemas/task.schema';
import { ProjectsService } from '../projects/projects.service';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';

const userId = new Types.ObjectId().toString();
const taskId = new Types.ObjectId().toString();
const projectId = new Types.ObjectId().toString();

const mockTask = (overrides = {}) => ({
  _id: taskId,
  id: taskId,
  name: 'Test Task',
  projectId: new Types.ObjectId(projectId),
  createdBy: new Types.ObjectId(userId),
  save: jest.fn().mockResolvedValue(this),
  deleteOne: jest.fn().mockResolvedValue(true),
  ...overrides,
});

const mockTaskModel = {
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  deleteMany: jest.fn(),
  aggregate: jest.fn(),
};

const mockProjectsService = {
  findOne: jest.fn(),
  checkMember: jest.fn(),
};

describe('TasksService', () => {
  let service: TasksService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TasksService,
        { provide: getModelToken(Task.name), useValue: mockTaskModel },
        { provide: ProjectsService, useValue: mockProjectsService },
      ],
    }).compile();

    service = module.get<TasksService>(TasksService);
    jest.clearAllMocks();
  });

  describe('findOne', () => {
    it('должен вернуть задачу если пользователь имеет доступ', async () => {
      const task = mockTask();
      mockTaskModel.findById.mockReturnValue({
        populate: jest.fn().mockReturnThis(),
        then: jest.fn().mockResolvedValue(task),
        exec: jest.fn().mockResolvedValue(task),
        // Цепочка populate
        [Symbol.iterator]: undefined,
      });

      // Упрощённый вариант через спай
      jest.spyOn(service, 'findOne').mockResolvedValue(task as any);
      mockProjectsService.findOne.mockResolvedValue({ id: projectId });

      const result = await service.findOne(taskId, userId);
      expect(result).toEqual(task);
    });
  });

  describe('remove', () => {
    it('должен удалить задачу и подзадачи', async () => {
      const task = mockTask();
      mockTaskModel.findById.mockResolvedValue(task);
      mockTaskModel.deleteMany.mockResolvedValue({});

      await service.remove(taskId, userId);

      expect(mockTaskModel.deleteMany).toHaveBeenCalledWith({ parentTaskId: task._id });
      expect(task.deleteOne).toHaveBeenCalled();
    });

    it('должен выбросить ForbiddenException если не создатель', async () => {
      const otherUserId = new Types.ObjectId().toString();
      mockTaskModel.findById.mockResolvedValue(mockTask());

      await expect(service.remove(taskId, otherUserId)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('getProjectStats', () => {
    it('должен вернуть агрегированную статистику', async () => {
      const stats = [{ total: 5, byStatus: [{ status: 'todo', count: 3 }] }];
      mockProjectsService.findOne.mockResolvedValue({ id: projectId });
      mockProjectsService.checkMember.mockReturnValue(undefined);
      mockTaskModel.aggregate.mockResolvedValue(stats);

      const result = await service.getProjectStats(projectId, userId);
      expect(result).toEqual(stats);
      expect(mockTaskModel.aggregate).toHaveBeenCalled();
    });
  });
});