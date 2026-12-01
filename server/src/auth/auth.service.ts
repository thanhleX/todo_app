import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import * as crypto from 'crypto';
import { UsersService } from '../users/users.service';
import { CreateUserDto } from './dto/create-user.dto';
import { User } from '../users/user.entity';
import { Role } from '../users/role.enum';

export type SafeUser = Omit<User, 'password' | 'refreshTokenHash'>;

interface JwtTokenPayload {
  sub: number;
  email: string;
  role: Role;
  type: 'access' | 'refresh';
}

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) {}

  private sanitizeUser(user: User): SafeUser {
    const result: Partial<User> = { ...user };
    delete result.password;
    delete result.refreshTokenHash;
    return result as SafeUser;
  }

  private hashToken(token: string): string {
    return crypto.createHash('sha256').update(token).digest('hex');
  }

  private getRefreshSecret(): string {
    return (
      this.configService.get<string>('JWT_REFRESH_SECRET') ||
      this.configService.getOrThrow<string>('JWT_SECRET')
    );
  }

  private async issueTokens(user: SafeUser) {
    const accessPayload: JwtTokenPayload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      type: 'access',
    };
    const refreshPayload: JwtTokenPayload = {
      email: user.email,
      sub: user.id,
      role: user.role,
      type: 'refresh',
    };

    const access_token = this.jwtService.sign(accessPayload, {
      expiresIn: '15m',
    });
    const refresh_token = this.jwtService.sign(refreshPayload, {
      secret: this.getRefreshSecret(),
      expiresIn: '7d',
    });

    await this.usersService.updateRefreshTokenHash(
      user.id,
      this.hashToken(refresh_token),
    );

    return { access_token, refresh_token };
  }

  async validateUser(email: string, pass: string): Promise<SafeUser | null> {
    const user = await this.usersService.findOneWithPassword(email);
    if (!user || !(await bcrypt.compare(pass, user.password))) {
      return null;
    }
    if (!user.isActive) {
      throw new ForbiddenException('Account has been disabled');
    }
    return this.sanitizeUser(user);
  }

  async login(user: SafeUser) {
    return this.issueTokens(user);
  }

  async register(userDto: CreateUserDto): Promise<SafeUser> {
    const existingUser = await this.usersService.findOne(userDto.email);
    if (existingUser) {
      throw new ConflictException('Email already exists');
    }

    const hashedPassword = await bcrypt.hash(userDto.password, 10);
    const createdUser = await this.usersService.create({
      email: userDto.email,
      password: hashedPassword,
      role: Role.User,
      isActive: true,
    });

    return this.sanitizeUser(createdUser);
  }

  async refreshTokens(refreshToken: string) {
    let payload: JwtTokenPayload;
    try {
      payload = this.jwtService.verify<JwtTokenPayload>(refreshToken, {
        secret: this.getRefreshSecret(),
      });
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('Invalid token type');
    }

    const user = await this.usersService.findByIdWithRefreshToken(payload.sub);
    if (!user || !user.refreshTokenHash) {
      throw new UnauthorizedException('Refresh token revoked');
    }
    if (!user.isActive) {
      throw new ForbiddenException('Account has been disabled');
    }

    const incomingHash = Buffer.from(this.hashToken(refreshToken), 'hex');
    const storedHash = Buffer.from(user.refreshTokenHash, 'hex');
    if (
      incomingHash.length !== storedHash.length ||
      !crypto.timingSafeEqual(incomingHash, storedHash)
    ) {
      throw new UnauthorizedException('Refresh token mismatch');
    }

    return this.issueTokens(this.sanitizeUser(user));
  }

  async logout(userId: number) {
    await this.usersService.updateRefreshTokenHash(userId, null);
    return { message: 'Logged out successfully' };
  }
}
