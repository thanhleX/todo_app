import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from './user.entity';
import { Todo } from '../todos/todo.entity';
import { TodoStatus } from '../todos/todo.enums';
import { GetUsersQueryDto } from './dto/get-users-query.dto';
import { Role } from './role.enum';

export interface PaginatedUsers {
  data: User[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface AdminStats {
  totalUsers: number;
  activeUsers: number;
  totalTodos: number;
  completedTodos: number;
}

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private usersRepository: Repository<User>,
    @InjectRepository(Todo)
    private todosRepository: Repository<Todo>,
  ) {}

  async findOne(email: string): Promise<User | null> {
    return this.usersRepository.findOne({ where: { email } });
  }

  async findById(id: number): Promise<User | null> {
    return this.usersRepository.findOne({ where: { id } });
  }

  async findOneWithPassword(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password')
      .where('user.email = :email', { email })
      .getOne();
  }

  async findByIdWithRefreshToken(id: number): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.refreshTokenHash')
      .where('user.id = :id', { id })
      .getOne();
  }

  async updateRefreshTokenHash(
    userId: number,
    refreshTokenHash: string | null,
  ): Promise<void> {
    await this.usersRepository.update(userId, { refreshTokenHash });
  }

  async create(user: Partial<User>): Promise<User> {
    const newUser = this.usersRepository.create(user);
    return this.usersRepository.save(newUser);
  }

  async findAll(query: GetUsersQueryDto = {}): Promise<PaginatedUsers> {
    const page = query.page ?? 1;
    const limit = query.limit ?? 10;

    const qb = this.usersRepository.createQueryBuilder('user');

    if (query.search) {
      qb.where('LOWER(user.email) LIKE :search', {
        search: `%${query.search.toLowerCase()}%`,
      });
    }

    qb.orderBy('user.created_at', 'DESC')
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

  async getAdminStats(): Promise<AdminStats> {
    const [totalUsers, activeUsers, totalTodos, completedTodos] =
      await Promise.all([
        this.usersRepository.count(),
        this.usersRepository.count({ where: { isActive: true } }),
        this.todosRepository.count(),
        this.todosRepository.count({ where: { status: TodoStatus.Done } }),
      ]);

    return {
      totalUsers,
      activeUsers,
      totalTodos,
      completedTodos,
    };
  }

  async updateStatus(
    id: number,
    isActive: boolean,
    currentAdminId: number,
  ): Promise<User> {
    if (id === currentAdminId) {
      throw new BadRequestException('You cannot change your own active status');
    }

    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    user.isActive = isActive;
    if (!isActive) {
      user.refreshTokenHash = null;
    }

    return this.usersRepository.save(user);
  }

  async updateRole(
    id: number,
    role: Role,
    currentAdminId: number,
  ): Promise<User> {
    if (id === currentAdminId) {
      throw new BadRequestException('You cannot change your own role');
    }

    const user = await this.findById(id);
    if (!user) {
      throw new NotFoundException(`User with ID ${id} not found`);
    }

    user.role = role;
    return this.usersRepository.save(user);
  }
}
