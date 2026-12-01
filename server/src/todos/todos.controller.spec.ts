import { Test, TestingModule } from '@nestjs/testing';
import { Role } from '../users/role.enum';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';

describe('TodosController', () => {
  let controller: TodosController;
  const mockTodosService = {
    create: jest.fn(),
    findAll: jest.fn(),
    getStats: jest.fn(),
    findOne: jest.fn(),
    update: jest.fn(),
    remove: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TodosController],
      providers: [
        {
          provide: TodosService,
          useValue: mockTodosService,
        },
      ],
    }).compile();

    controller = module.get<TodosController>(TodosController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('should pass user id and query when listing todos', async () => {
    const user = { id: 5, email: 'user@example.com', role: Role.User };
    const query = { page: 1, limit: 10 };
    mockTodosService.findAll.mockResolvedValue({
      data: [],
      meta: { total: 0, page: 1, limit: 10, totalPages: 1 },
    });

    await controller.findAll(query, user);

    expect(mockTodosService.findAll).toHaveBeenCalledWith(5, query);
  });

  it('should fetch todo stats for the authenticated user', async () => {
    const user = { id: 5, email: 'user@example.com', role: Role.User };
    mockTodosService.getStats.mockResolvedValue({
      total: 2,
      todo: 1,
      inProgress: 0,
      done: 1,
      overdue: 0,
    });

    const stats = await controller.getStats(user);

    expect(mockTodosService.getStats).toHaveBeenCalledWith(5);
    expect(stats.total).toBe(2);
  });
});
