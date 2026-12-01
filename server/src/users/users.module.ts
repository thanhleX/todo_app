import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { AdminSeederService } from './admin-seeder.service';
import { User } from './user.entity';
import { Todo } from '../todos/todo.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User, Todo])],
  providers: [UsersService, AdminSeederService],
  controllers: [UsersController],
  exports: [UsersService],
})
export class UsersModule {}
