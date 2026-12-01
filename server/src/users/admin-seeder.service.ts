import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcrypt';
import { UsersService } from './users.service';
import { Role } from './role.enum';

@Injectable()
export class AdminSeederService implements OnApplicationBootstrap {
  private readonly logger = new Logger(AdminSeederService.name);

  constructor(
    private readonly usersService: UsersService,
    private readonly configService: ConfigService,
  ) {}

  async onApplicationBootstrap(): Promise<void> {
    await this.seedAdmin();
  }

  async seedAdmin(): Promise<void> {
    const adminEmail = (
      this.configService.get<string>('ADMIN_EMAIL') || 'admin@example.com'
    )
      .trim()
      .toLowerCase();

    const configuredPassword = this.configService.get<string>('ADMIN_PASSWORD');
    const isProduction =
      this.configService.get<string>('NODE_ENV') === 'production';

    let adminPassword = configuredPassword;
    if (!adminPassword) {
      if (isProduction) {
        this.logger.warn(
          'ADMIN_PASSWORD is not set in production; skipping default admin seeding.',
        );
        return;
      }
      adminPassword = 'Admin@123';
      this.logger.warn(
        `ADMIN_PASSWORD is not set. Using development fallback password for ${adminEmail}. Set ADMIN_PASSWORD in .env for custom credentials.`,
      );
    }

    try {
      const existingAdmin = await this.usersService.findOne(adminEmail);
      if (existingAdmin) {
        this.logger.log(
          `Admin account already exists (${adminEmail}), skipping.`,
        );
        return;
      }

      const hashedPassword = await bcrypt.hash(adminPassword, 10);
      await this.usersService.create({
        email: adminEmail,
        password: hashedPassword,
        role: Role.Admin,
        isActive: true,
      });
      this.logger.log(`Default admin account created: ${adminEmail}`);
    } catch (error) {
      this.logger.error(
        `Failed to seed default admin account (${adminEmail})`,
        error instanceof Error ? error.stack : String(error),
      );
    }
  }
}
