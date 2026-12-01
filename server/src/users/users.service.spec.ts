import { BadRequestException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Todo } from '../todos/todo.entity';
import { Role } from './role.enum';
import { User } from './user.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  const mockUsersRepo = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    count: jest.fn(),
    update: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockTodosRepo = {
    count: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsersService,
        { provide: getRepositoryToken(User), useValue: mockUsersRepo },
        { provide: getRepositoryToken(Todo), useValue: mockTodosRepo },
      ],
    }).compile();

    service = module.get<UsersService>(UsersService);
  });

  it('should prevent an admin from disabling themselves', async () => {
    await expect(service.updateStatus(1, false, 1)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should prevent an admin from changing their own role', async () => {
    await expect(service.updateRole(1, Role.User, 1)).rejects.toThrow(
      BadRequestException,
    );
  });

  it('should return aggregated admin stats', async () => {
    mockUsersRepo.count.mockResolvedValueOnce(10).mockResolvedValueOnce(8);
    mockTodosRepo.count.mockResolvedValueOnce(25).mockResolvedValueOnce(12);

    const stats = await service.getAdminStats();

    expect(stats).toEqual({
      totalUsers: 10,
      activeUsers: 8,
      totalTodos: 25,
      completedTodos: 12,
    });
  });
});
