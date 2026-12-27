import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';

import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';

import * as bodyParser from 'body-parser';
import { DataSource } from 'typeorm';

async function bootstrap() {
        try {
                // ==========================================
                // 1. INITIALIZE NESTJS APPLICATION
                // ==========================================

                const app = await NestFactory.create<NestExpressApplication>(AppModule, {
                        logger: ['log', 'error', 'warn', 'debug'],
                });

                const configService = app.get(ConfigService);
                const port = Number(configService.get<string>('PORT', '5000'));

                // ==========================================
                // 2. DATABASE CONNECTION CHECK
                // ==========================================

                const dataSource = app.get(DataSource);

                if (!dataSource.isInitialized) {
                        throw new Error('Database chưa được khởi tạo!');
                }

                const dbInfo = await dataSource.query(`
            SELECT
                DATABASE() AS database_name,
                @@hostname AS database_host,
                VERSION() AS database_version
        `);

                const [userCount] = await dataSource.query('SELECT COUNT(*) AS total FROM users');

                const [roleCount] = await dataSource.query('SELECT COUNT(*) AS total FROM roles');

                const [categoryCount] = await dataSource.query(
                        'SELECT COUNT(*) AS total FROM categories'
                );

                const [orderCount] = await dataSource.query('SELECT COUNT(*) AS total FROM orders');

                console.log('\n');
                console.log('==========================================');
                console.log('       NEXASALES DATABASE STATUS');
                console.log('==========================================');

                console.log('Database       :', dbInfo[0].database_name);
                console.log('Server         :', dbInfo[0].database_host);
                console.log('MySQL Version  :', dbInfo[0].database_version);

                console.log('------------------------------------------');
                console.log('Users          :', userCount.total);
                console.log('Roles          :', roleCount.total);
                console.log('Categories     :', categoryCount.total);
                console.log('Orders         :', orderCount.total);

                console.log('==========================================');
                console.log('DATABASE CONNECTION SUCCESS!');
                console.log('==========================================\n');

                // ==========================================
                // 3. CORS CONFIGURATION
                // ==========================================

                const allowedOrigins = configService
                        .get<string>('CORS_ORIGINS')
                        ?.split(',')
                        .map((origin) => origin.trim().replace(/\/+$/, ''))
                        .filter(Boolean) || ['http://localhost:8000'];

                app.enableCors({
                        origin: (origin, callback) => {
                                const normalizedOrigin = origin?.replace(/\/+$/, '');

                                if (
                                        !normalizedOrigin ||
                                        allowedOrigins.includes(normalizedOrigin)
                                ) {
                                        callback(null, true);
                                } else {
                                        callback(new Error('Không được phép bởi CORS'));
                                }
                        },

                        credentials: true,

                        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],

                        allowedHeaders: [
                                'Content-Type',
                                'Authorization',
                                'ngrok-skip-browser-warning',
                        ],
                });

                // ==========================================
                // 4. BODY PARSER
                // ==========================================

                app.use(
                        bodyParser.json({
                                limit: '10mb',
                        })
                );

                app.use(
                        bodyParser.urlencoded({
                                limit: '10mb',
                                extended: true,
                        })
                );

                // ==========================================
                // 5. GLOBAL VALIDATION
                // ==========================================

                app.useGlobalPipes(
                        new ValidationPipe({
                                whitelist: true,
                                forbidNonWhitelisted: true,
                                transform: true,
                        })
                );

                // ==========================================
                // 6. START SERVER
                // ==========================================

                await app.listen(port, '0.0.0.0');

                // ==========================================
                // 7. SERVER INFORMATION
                // ==========================================

                const serverUrl = `http://localhost:${port}`;

                console.log('\n');
                console.log('==========================================');
                console.log('       NEXASALES API SERVER');
                console.log('==========================================');

                console.log('Application :', serverUrl);
                console.log('Port        :', port);
                console.log('Status      : RUNNING');

                console.log('------------------------------------------');
                console.log('ORDER API ROUTES');

                console.log('GET    /orders/get-all-orders');
                console.log('POST   /orders/create-order');
                console.log('DELETE /orders/delete-order/:orderId');
                console.log('PATCH  /orders/update-status/:orderId');

                console.log('==========================================');
                console.log('SERVER STARTED SUCCESSFULLY');
                console.log('==========================================\n');
        } catch (error) {
                console.error('\n==========================================');
                console.error('       NEXASALES STARTUP ERROR');
                console.error('==========================================');
                console.error(error);
                console.error('==========================================\n');

                process.exit(1);
        }
}

bootstrap();
