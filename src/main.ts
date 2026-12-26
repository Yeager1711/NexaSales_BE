import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ConfigService } from '@nestjs/config';
import { NestExpressApplication } from '@nestjs/platform-express';
import { ValidationPipe } from '@nestjs/common';
import * as bodyParser from 'body-parser';

async function bootstrap() {
        const app = await NestFactory.create<NestExpressApplication>(AppModule);

        const configService = app.get(ConfigService);
        const port = configService.get<number>('PORT') || 5000;

        const allowedOrigins = configService
                .get<string>('CORS_ORIGINS')
                ?.split(',')
                .map((origin) => origin.trim().replace(/\/$/, '')) || ['http://localhost:8000'];

        app.enableCors({
                origin: (origin, callback) => {
                        const normalizedOrigin = origin?.replace(/\/$/, '');

                        if (!normalizedOrigin || allowedOrigins.includes(normalizedOrigin)) {
                                callback(null, true);
                        } else {
                                callback(new Error('Không được phép bởi CORS'));
                        }
                },
                credentials: true,
                methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
                allowedHeaders: 'Content-Type, Authorization, ngrok-skip-browser-warning',
        });

        app.use(bodyParser.json({ limit: '10mb' }));
        app.use(bodyParser.urlencoded({ limit: '10mb', extended: true }));

        app.useGlobalPipes(
                new ValidationPipe({
                        whitelist: true,
                        forbidNonWhitelisted: true,
                        transform: true,
                })
        );

        await app.listen(port);

        console.log(`Application is running on: http://localhost:${port}`);
}

bootstrap();
