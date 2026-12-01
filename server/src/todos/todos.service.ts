import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Todo } from './todo.entity';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { GetTodosQueryDto } from './dto/get-todos-query.dto';
import { TodoStatus } from './todo.enums';

export interface PaginatedTodos {
  data: Todo[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface TodoStats {
  total: number;
  todo: number;
  inProgress: number;
  done: number;
  overdue: number;
}

@Injectable()
export class TodosService {
  constructor(
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
  ) {}

  async findAll(
    userId: number,
    query: GetTodosQueryDto = {},
  ): Promise<PaginatedTodos> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;
    const sortBy = query.sortBy ?? 'createdAt';
    const sortOrder = query.sortOrder ?? 'DESC';

    const qb = this.todosRepository
      .createQueryBuilder('todo')
      .where('todo.userId = :userId', { userId });

    if (query.status) {
      qb.andWhere('todo.status = :status', { status: query.status });
    }

    if (query.priority) {
      qb.andWhere('todo.priority = :priority', { priority: query.priority });
    }

    if (query.search) {
      qb.andWhere(
        "(LOWER(todo.title) LIKE :search OR LOWER(COALESCE(todo.description, '')) LIKE :search)",
        { search: `%${query.search.toLowerCase()}%` },
      );
    }

    if (sortBy === 'priority') {
      qb.addSelect(
        "CASE todo.priority WHEN 'high' THEN 3 WHEN 'medium' THEN 2 ELSE 1 END",
        'priority_rank',
      ).orderBy('priority_rank', sortOrder);
    } else if (sortBy === 'dueDate') {
      qb.orderBy('todo.dueDate IS NULL', 'ASC').addOrderBy(
        'todo.dueDate',
        sortOrder,
      );
    } else {
      qb.orderBy(`todo.${sortBy}`, sortOrder);
    }

    qb.addOrderBy('todo.id', 'DESC')
      .skip((page - 1) * limit)
      .take(limit);

    const [data, total] = await qb.getManyAndCount();

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    };
  }

  async getStats(userId: number): Promise<TodoStats> {
    const now = new Date();
    const [total, todo, inProgress, done, overdue] = await Promise.all([
      this.todosRepository.count({ where: { userId } }),
      this.todosRepository.count({
        where: { userId, status: TodoStatus.Todo },
      }),
      this.todosRepository.count({
        where: { userId, status: TodoStatus.InProgress },
      }),
      this.todosRepository.count({
        where: { userId, status: TodoStatus.Done },
      }),
      this.todosRepository
        .createQueryBuilder('todo')
        .where('todo.userId = :userId', { userId })
        .andWhere('todo.status != :done', { done: TodoStatus.Done })
        .andWhere('todo.dueDate IS NOT NULL')
        .andWhere('todo.dueDate < :now', { now })
        .getCount(),
    ]);

    return { total, todo, inProgress, done, overdue };
  }

  async findOne(id: number, userId: number): Promise<Todo> {
    const todo = await this.todosRepository.findOneBy({ id });
    if (!todo) {
      throw new NotFoundException(`Todo with ID ${id} not found`);
    }
    if (todo.userId !== userId) {
      throw new ForbiddenException(
        'You do not have permission to access this todo',
      );
    }
    return todo;
  }

  async create(createTodoDto: CreateTodoDto, userId: number): Promise<Todo> {
    const status = createTodoDto.status ?? TodoStatus.Todo;
    const todo = this.todosRepository.create({
      title: createTodoDto.title,
      description: createTodoDto.description ?? null,
      status,
      priority: createTodoDto.priority,
      dueDate: createTodoDto.dueDate ? new Date(createTodoDto.dueDate) : null,
      isCompleted: status === TodoStatus.Done,
      userId,
    });
    return this.todosRepository.save(todo);
  }

  async update(
    id: number,
    updateTodoDto: UpdateTodoDto,
    userId: number,
  ): Promise<Todo> {
    const todo = await this.findOne(id, userId);

    if (updateTodoDto.title !== undefined) {
      todo.title = updateTodoDto.title;
    }
    if (updateTodoDto.description !== undefined) {
      todo.description = updateTodoDto.description;
    }
    if (updateTodoDto.priority !== undefined) {
      todo.priority = updateTodoDto.priority;
    }
    if (updateTodoDto.dueDate !== undefined) {
      todo.dueDate = updateTodoDto.dueDate
        ? new Date(updateTodoDto.dueDate)
        : null;
    }

    if (updateTodoDto.status !== undefined) {
      todo.status = updateTodoDto.status;
      todo.isCompleted = updateTodoDto.status === TodoStatus.Done;
    } else if (updateTodoDto.isCompleted !== undefined) {
      todo.isCompleted = updateTodoDto.isCompleted;
      todo.status = updateTodoDto.isCompleted
        ? TodoStatus.Done
        : todo.status === TodoStatus.Done
          ? TodoStatus.Todo
          : todo.status;
    }

    return this.todosRepository.save(todo);
  }

  async remove(id: number, userId: number): Promise<void> {
    const todo = await this.findOne(id, userId);
    await this.todosRepository.remove(todo);
  }
}
