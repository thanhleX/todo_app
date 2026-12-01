import {
  Entity,
  Column,
  PrimaryGeneratedColumn,
  CreateDateColumn,
  UpdateDateColumn,
  ManyToOne,
  JoinColumn,
  Index,
} from 'typeorm';
import { Exclude } from 'class-transformer';
import { User } from '../users/user.entity';
import { TodoPriority, TodoStatus } from './todo.enums';

@Entity('todos')
@Index(['userId', 'status'])
@Index(['userId', 'createdAt'])
export class Todo {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 255 })
  title: string;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({
    type: 'enum',
    enum: TodoStatus,
    default: TodoStatus.Todo,
  })
  status: TodoStatus;

  @Column({
    type: 'enum',
    enum: TodoPriority,
    default: TodoPriority.Medium,
  })
  priority: TodoPriority;

  @Column({ type: 'datetime', nullable: true, name: 'due_date' })
  dueDate: Date | null;

  @Column({ default: false, name: 'is_completed' })
  isCompleted: boolean;

  @Column({ name: 'user_id' })
  userId: number;

  @Exclude()
  @ManyToOne(() => User, (user) => user.todos, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @CreateDateColumn({ name: 'created_at' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at' })
  updatedAt: Date;
}
