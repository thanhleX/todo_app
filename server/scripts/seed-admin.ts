import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { AdminSeederService } from '../src/users/admin-seeder.service';

async function bootstrap() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const adminSeeder = app.get(AdminSeederService);
  await adminSeeder.seedAdmin();
  await app.close();
}

void bootstrap();
