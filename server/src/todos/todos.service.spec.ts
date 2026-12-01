import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Todo } from './todo.entity';
import { TodoPriority, TodoStatus } from './todo.enums';
import { TodosService } from './todos.service';

describe('TodosService', () => {
  let service: TodosService;

  const mockQueryBuilder = {
    where: jest.fn().mockReturnThis(),
    andWhere: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
    getCount: jest.fn(),
  };

  const mockTodosRepository = {
    createQueryBuilder: jest.fn(() => mockQueryBuilder),
    count: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TodosService,
        {
          provide: getRepositoryToken(Todo),
          useValue: mockTodosRepository,
        },
      ],
    }).compile();

    service = module.get<TodosService>(TodosService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should return paginated todos with filters for the current user', async () => {
    const todos = [
      {
        id: 1,
        title: 'Task 1',
        status: TodoStatus.Todo,
        priority: TodoPriority.High,
        isCompleted: false,
        userId: 7,
      },
    ];
    mockQueryBuilder.getManyAndCount.mockResolvedValue([todos, 1]);

    const result = await service.findAll(7, {
      status: TodoStatus.Todo,
      priority: TodoPriority.High,
      search: 'task',
      page: 1,
      limit: 10,
    });

    expect(mockTodosRepository.createQueryBuilder).toHaveBeenCalledWith('todo');
    expect(mockQueryBuilder.where).toHaveBeenCalledWith(
      'todo.userId = :userId',
      { userId: 7 },
    );
    expect(result).toEqual({
      data: todos,
      meta: { total: 1, page: 1, limit: 10, totalPages: 1 },
    });
  });

  it('should sync isCompleted when updating todo status to done', async () => {
    const existing = {
      id: 1,
      title: 'Test',
      status: TodoStatus.Todo,
      priority: TodoPriority.Medium,
      isCompleted: false,
      userId: 3,
    };
    mockTodosRepository.findOneBy.mockResolvedValue(existing);
    mockTodosRepository.save.mockImplementation((entity) =>
      Promise.resolve(entity),
    );

    const updated = await service.update(1, { status: TodoStatus.Done }, 3);

    expect(updated.status).toBe(TodoStatus.Done);
    expect(updated.isCompleted).toBe(true);
  });

  it('should throw NotFoundException when todo does not exist', async () => {
    mockTodosRepository.findOneBy.mockResolvedValue(null);

    await expect(service.findOne(99, 1)).rejects.toThrow(NotFoundException);
  });

  it('should throw ForbiddenException when accessing another user todo', async () => {
    mockTodosRepository.findOneBy.mockResolvedValue({
      id: 1,
      title: 'Private task',
      userId: 2,
    });

    await expect(service.findOne(1, 1)).rejects.toThrow(ForbiddenException);
  });
});
