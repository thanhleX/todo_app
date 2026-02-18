
import * as mysql from 'mysql2/promise';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    try {
        // Basic .env parsing
        const envPath = path.resolve(__dirname, '../.env');
        let env: Record<string, string> = {};
        if (fs.existsSync(envPath)) {
            const envFile = fs.readFileSync(envPath, 'utf-8');
            envFile.split('\n').forEach(line => {
                const [key, value] = line.split('=');
                if (key && value) {
                    env[key.trim()] = value.trim();
                }
            });
        }

        const connection = await mysql.createConnection({
            host: env.DB_HOST || 'localhost',
            port: parseInt(env.DB_PORT || '3306'),
            user: env.DB_USERNAME || 'root',
            password: env.DB_PASSWORD || 'admin123',
        });

        const dbName = env.DB_NAME || 'todo_db';

        console.log(`Checking database: ${dbName}...`);

        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
        console.log(`Database ${dbName} created or already exists.`);

        await connection.end();
        process.exit(0);
    } catch (error) {
        console.error('Error creating database:', error);
        process.exit(1);
    }
}

bootstrap();
