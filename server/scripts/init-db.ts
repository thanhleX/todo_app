
import * as mysql from 'mysql2/promise';
import * as fs from 'fs';
import * as path from 'path';

async function bootstrap() {
    try {
        const envPath = path.resolve(__dirname, '../.env');
        const env: Record<string, string> = {};
        if (fs.existsSync(envPath)) {
            const envFile = fs.readFileSync(envPath, 'utf-8');
            envFile.split('\n').forEach((line) => {
                const trimmed = line.trim();
                if (!trimmed || trimmed.startsWith('#')) return;
                const separatorIndex = trimmed.indexOf('=');
                if (separatorIndex > 0) {
                    const key = trimmed.slice(0, separatorIndex).trim();
                    const value = trimmed.slice(separatorIndex + 1).trim();
                    env[key] = value;
                }
            });
        }

        const host = env.DB_HOST || process.env.DB_HOST || 'localhost';
        const port = parseInt(env.DB_PORT || process.env.DB_PORT || '3306', 10);
        const user = env.DB_USERNAME || process.env.DB_USERNAME || 'root';
        const password = env.DB_PASSWORD ?? process.env.DB_PASSWORD ?? '';
        const dbName = env.DB_NAME || process.env.DB_NAME || 'todo_db';

        if (!/^[a-zA-Z0-9_]+$/.test(dbName)) {
            throw new Error(`Invalid database name: ${dbName}`);
        }

        const connection = await mysql.createConnection({
            host,
            port,
            user,
            password,
        });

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
