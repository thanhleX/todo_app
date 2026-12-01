import { Strategy } from 'passport-local';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { AuthService, SafeUser } from './auth.service';

@Injectable()
export class LocalStrategy extends PassportStrategy(Strategy) {
  constructor(private authService: AuthService) {
    super({ usernameField: 'email' });
  }

  async validate(email: string, pass: string): Promise<SafeUser> {
    const normalizedEmail = email.trim().toLowerCase();
    const user = await this.authService.validateUser(normalizedEmail, pass);
    if (!user) {
      throw new UnauthorizedException();
    }
    return user;
  }
}
