import { Test, TestingModule } from '@nestjs/testing';
import { ProjectsService } from './projects.service';
import { getModelToken } from '@nestjs/mongoose';
import { Project } from './schemas/project.schema';
import { NotFoundException, ForbiddenException } from '@nestjs/common';
import { Types } from 'mongoose';

const userId = new Types.ObjectId().toString();
const projectId = new Types.ObjectId().toString();

const mockProject = (overrides = {}) => ({
  _id: projectId,
  id: projectId,
  name: 'Test Project',
  createdBy: new Types.ObjectId(userId),
  assignedUsers: [new Types.ObjectId(userId)],
  save: jest.fn().mockResolvedValue(this),
  deleteOne: jest.fn().mockResolvedValue(true),
  ...overrides,
});

const mockProjectModel = {
  new: jest.fn(),
  constructor: jest.fn(),
  find: jest.fn(),
  findById: jest.fn(),
  findByIdAndUpdate: jest.fn(),
  save: jest.fn(),
};

describe('ProjectsService', () => {
  let service: ProjectsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProjectsService,
        { provide: getModelToken(Project.name), useValue: mockProjectModel },
      ],
    }).compile();

    service = module.get<ProjectsService>(ProjectsService);
    jest.clearAllMocks();
  });

  describe('findOne', () => {
    it('должен вернуть проект если пользователь является участником', async () => {
      const project = mockProject();
      mockProjectModel.findById.mockResolvedValue(project);

      const result = await service.findOne(projectId, userId);
      expect(result).toEqual(project);
    });

    it('должен выбросить NotFoundException если проект не найден', async () => {
      mockProjectModel.findById.mockResolvedValue(null);

      await expect(service.findOne(projectId, userId)).rejects.toThrow(NotFoundException);
    });

    it('должен выбросить ForbiddenException если пользователь не участник', async () => {
      const otherUserId = new Types.ObjectId().toString();
      mockProjectModel.findById.mockResolvedValue(mockProject());

      await expect(service.findOne(projectId, otherUserId)).rejects.toThrow(ForbiddenException);
    });
  });

  describe('remove', () => {
    it('должен удалить проект если пользователь — владелец', async () => {
      const project = mockProject();
      mockProjectModel.findById.mockResolvedValue(project);

      await service.remove(projectId, userId);
      expect(project.deleteOne).toHaveBeenCalled();
    });

    it('должен выбросить ForbiddenException если пользователь не владелец', async () => {
      const otherUserId = new Types.ObjectId().toString();
      mockProjectModel.findById.mockResolvedValue(mockProject());

      await expect(service.remove(projectId, otherUserId)).rejects.toThrow(ForbiddenException);
    });
  });
});