import {
  ConflictException,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { Role } from '../users/role.enum';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

describe('AuthService', () => {
  let service: AuthService;

  const mockUsersService = {
    findOne: jest.fn(),
    findOneWithPassword: jest.fn(),
    findByIdWithRefreshToken: jest.fn(),
    updateRefreshTokenHash: jest.fn(),
    create: jest.fn(),
  };

  const mockJwtService = {
    sign: jest.fn(),
    verify: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
    getOrThrow: jest.fn().mockReturnValue('test-secret'),
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
        { provide: ConfigService, useValue: mockConfigService },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should throw ConflictException when registering duplicate email', async () => {
    mockUsersService.findOne.mockResolvedValue({
      id: 1,
      email: 'dup@example.com',
    });

    await expect(
      service.register({ email: 'dup@example.com', password: 'password123' }),
    ).rejects.toThrow(ConflictException);
  });

  it('should throw ForbiddenException when validating a disabled user', async () => {
    const hashedPassword = await bcrypt.hash('password123', 10);
    mockUsersService.findOneWithPassword.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      password: hashedPassword,
      role: Role.User,
      isActive: false,
    });

    await expect(
      service.validateUser('user@example.com', 'password123'),
    ).rejects.toThrow(ForbiddenException);
  });

  it('should rotate tokens when refresh token is valid', async () => {
    const incomingRefreshToken = 'valid-refresh-token';
    const tokenHash = crypto
      .createHash('sha256')
      .update(incomingRefreshToken)
      .digest('hex');

    mockJwtService.verify.mockReturnValue({
      sub: 1,
      email: 'user@example.com',
      role: Role.User,
      type: 'refresh',
    });
    mockUsersService.findByIdWithRefreshToken.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      role: Role.User,
      isActive: true,
      refreshTokenHash: tokenHash,
    });
    mockJwtService.sign
      .mockReturnValueOnce('new-access')
      .mockReturnValueOnce('new-refresh');

    const result = await service.refreshTokens(incomingRefreshToken);

    expect(result).toEqual({
      access_token: 'new-access',
      refresh_token: 'new-refresh',
    });
    expect(mockUsersService.updateRefreshTokenHash).toHaveBeenCalledWith(
      1,
      expect.any(String),
    );
  });

  it('should reject refresh token if hash does not match stored token', async () => {
    mockJwtService.verify.mockReturnValue({
      sub: 1,
      email: 'user@example.com',
      role: Role.User,
      type: 'refresh',
    });
    mockUsersService.findByIdWithRefreshToken.mockResolvedValue({
      id: 1,
      email: 'user@example.com',
      role: Role.User,
      isActive: true,
      refreshTokenHash: '0'.repeat(64),
    });

    await expect(service.refreshTokens('tampered-token')).rejects.toThrow(
      UnauthorizedException,
    );
  });
});
