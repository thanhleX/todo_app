
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { UsersService } from '../src/users/users.service';
import { Role } from '../src/users/role.enum';
import * as bcrypt from 'bcrypt';

async function bootstrap() {
    const app = await NestFactory.createApplicationContext(AppModule);
    const usersService = app.get(UsersService);

    const adminEmail = 'admin@example.com';
    const adminPassword = 'admin123';

    console.log(`Checking for existing admin user: ${adminEmail}`);
    const existingAdmin = await usersService.findOne(adminEmail);

    if (existingAdmin) {
        console.log('✅ Admin user already exists.');
    } else {
        console.log('Creating admin user...');
        const hashedPassword = await bcrypt.hash(adminPassword, 10);

        // We need to use 'save' directly or ensure create method handles role if DTO doesn't
        // Since usersService.create takes Partial<User>, we can pass role.

        // However, usersService.create inside uses bcrypt hash? 
        // Let's check users.service.ts content again.
        // It creates and saves. secure password hashing is done in AuthService.register usually.
        // usersService.create just saves what is given? 
        // Let's look at users.service.ts again to be sure.

        // In step 68, usersService.create:
        // async create(user: Partial<User>): Promise<User> {
        //    const newUser = this.usersRepository.create(user);
        //    return this.usersRepository.save(newUser);
        // }

        // So it does NOT hash password. We must hash it here.

        await usersService.create({
            email: adminEmail,
            password: hashedPassword,
            role: Role.Admin,
        });
        console.log(`✅ Admin user created: ${adminEmail} / ${adminPassword}`);
    }

    await app.close();
}

bootstrap();
