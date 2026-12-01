import { ConfigService } from '@nestjs/config';
import { Test, TestingModule } from '@nestjs/testing';
import { AdminSeederService } from './admin-seeder.service';
import { Role } from './role.enum';
import { UsersService } from './users.service';

describe('AdminSeederService', () => {
  let service: AdminSeederService;

  const mockUsersService = {
    findOne: jest.fn(),
    create: jest
      .fn()
      .mockImplementation((payload: Record<string, unknown>) =>
        Promise.resolve(payload),
      ),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AdminSeederService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AdminSeederService>(AdminSeederService);
  });

  it('should create default admin if it does not exist', async () => {
    mockConfigService.get.mockImplementation((key: string) => {
      if (key === 'ADMIN_EMAIL') return 'Admin@Example.com ';
      if (key === 'ADMIN_PASSWORD') return 'secret123';
      if (key === 'NODE_ENV') return 'development';
      return undefined;
    });
    mockUsersService.findOne.mockResolvedValue(null);

    await service.seedAdmin();

    expect(mockUsersService.findOne).toHaveBeenCalledWith('admin@example.com');
    expect(mockUsersService.create).toHaveBeenCalledTimes(1);
    const createdCalls = mockUsersService.create.mock.calls as Array<
      [{ email: string; password: string; role: Role; isActive: boolean }]
    >;
    const createdPayload = createdCalls[0][0];
    expect(createdPayload.email).toBe('admin@example.com');
    expect(createdPayload.role).toBe(Role.Admin);
    expect(createdPayload.isActive).toBe(true);
    expect(createdPayload.password).not.toBe('secret123');
  });

  it('should skip creating admin when admin email already exists', async () => {
    mockConfigService.get.mockImplementation((key: string) => {
      if (key === 'ADMIN_EMAIL') return 'admin@example.com';
      if (key === 'ADMIN_PASSWORD') return 'secret123';
      if (key === 'NODE_ENV') return 'development';
      return undefined;
    });
    mockUsersService.findOne.mockResolvedValue({
      id: 1,
      email: 'admin@example.com',
      role: Role.Admin,
    });

    await service.seedAdmin();

    expect(mockUsersService.findOne).toHaveBeenCalledWith('admin@example.com');
    expect(mockUsersService.create).not.toHaveBeenCalled();
  });

  it('should use development fallback password when ADMIN_PASSWORD is unset in non-production', async () => {
    mockConfigService.get.mockImplementation((key: string) => {
      if (key === 'NODE_ENV') return 'development';
      return undefined;
    });
    mockUsersService.findOne.mockResolvedValue(null);

    await service.seedAdmin();

    expect(mockUsersService.findOne).toHaveBeenCalledWith('admin@example.com');
    expect(mockUsersService.create).toHaveBeenCalledTimes(1);
  });

  it('should skip seeding in production when ADMIN_PASSWORD is missing', async () => {
    mockConfigService.get.mockImplementation((key: string) => {
      if (key === 'NODE_ENV') return 'production';
      return undefined;
    });

    await service.seedAdmin();

    expect(mockUsersService.findOne).not.toHaveBeenCalled();
    expect(mockUsersService.create).not.toHaveBeenCalled();
  });
});
