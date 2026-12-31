import { Module, MiddlewareConsumer, NestModule, RequestMethod } from '@nestjs/common';

import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { JwtModule } from '@nestjs/jwt';

import { AuthMiddleware } from './middlewares/auth/auth.middleware';

import { AuthModule } from './modules/auth/register/auth.module';
import { AuthUserLoginModule } from './modules/auth/login/login_user.module';
import { UserModule } from './modules/auth/user/user.module';
import { CategoryModule } from './modules/category/category.module';
import { OrderModule } from './modules/order/orders.module';
import { ActivityHistoryModule } from './modules/activity-history/activity-history.module';

import { index } from './entities/index';

@Module({
        imports: [
                ConfigModule.forRoot({
                        isGlobal: true,
                        envFilePath: '.env',
                }),

                // JWT
                JwtModule.registerAsync({
                        imports: [ConfigModule],
                        inject: [ConfigService],
                        useFactory: (configService: ConfigService) => {
                                const secret = configService.get<string>('JWT_SECRET');

                                if (!secret) {
                                        throw new Error('JWT_SECRET chưa được cấu hình trong .env');
                                }

                                return {
                                        global: true,
                                        secret,
                                        signOptions: {
                                                expiresIn: '1d',
                                        },
                                };
                        },
                }),

                // MySQL - LOCAL
                // TypeOrmModule.forRootAsync({
                //         imports: [ConfigModule],
                //         inject: [ConfigService],
                //         useFactory: (configService: ConfigService) => {
                //                 const database = configService.get<string>(
                //                         'NexaSales_DB__DATABASE',
                //                         'nexasales'
                //                 );

                //                 return {
                //                         type: 'mysql' as const,
                //                         host: configService.get<string>('DB_HOST', '127.0.0.1'),
                //                         port: Number(configService.get<string>('DB_PORT', '3306')),
                //                         username: configService.get<string>('DB_USERNAME', 'root'),
                //                         password: configService.get<string>('DB_PASSWORD', ''),
                //                         database,
                //                         entities: index,
                //                         synchronize: false,
                //                         autoLoadEntities: false,
                //                         timezone: '+07:00',
                //                         dateStrings: ['DATE', 'DATETIME'],
                //                         charset: 'utf8mb4',
                //                 };
                //         },
                // }),

                // MySQL - PRODUCTION (cloud.layerbase)
                TypeOrmModule.forRootAsync({
                        imports: [ConfigModule],
                        inject: [ConfigService],
                        useFactory: (configService: ConfigService) => {
                                const host = configService.get<string>('DB_HOST');
                                const username = configService.get<string>('DB_USER');
                                const password = configService.get<string>('DB_PASSWORD');
                                const database = configService.get<string>('DB_NAME');

                                if (!host || !username || !password || !database) {
                                        throw new Error(
                                                'Thiếu cấu hình kết nối Database trong .env'
                                        );
                                }

                                return {
                                        type: 'mysql' as const,
                                        host,
                                        port: Number(configService.get<string>('DB_PORT', '3306')),
                                        username,
                                        password,
                                        database,

                                        entities: index,
                                        synchronize: false,
                                        autoLoadEntities: false,

                                        timezone: '+07:00',
                                        dateStrings: ['DATE', 'DATETIME'],
                                        charset: 'utf8mb4',

                                        ssl: {
                                                rejectUnauthorized: false,
                                        },

                                        retryAttempts: 5,
                                        retryDelay: 3000,
                                        logging: false,
                                };
                        },
                }),

                // Authentication
                AuthModule,
                AuthUserLoginModule,
                UserModule,

                // Business modules
                CategoryModule,
                OrderModule,
                ActivityHistoryModule,
        ],
})
export class AppModule implements NestModule {
        configure(consumer: MiddlewareConsumer) {
                consumer.apply(AuthMiddleware)
                        .exclude(
                                {
                                        path: 'auth/register',
                                        method: RequestMethod.POST,
                                },
                                {
                                        path: 'auth/login',
                                        method: RequestMethod.POST,
                                }
                        )
                        .forRoutes(
                                {
                                        path: 'users/(.*)',
                                        method: RequestMethod.ALL,
                                },
                                {
                                        path: 'auth/profile',
                                        method: RequestMethod.GET,
                                },
                                {
                                        path: 'categories',
                                        method: RequestMethod.ALL,
                                },
                                {
                                        path: 'categories/(.*)',
                                        method: RequestMethod.ALL,
                                },
                                {
                                        path: 'orders',
                                        method: RequestMethod.ALL,
                                },
                                {
                                        path: 'orders/(.*)',
                                        method: RequestMethod.ALL,
                                },
                                {
                                        path: 'activity-history',
                                        method: RequestMethod.ALL,
                                },
                                {
                                        path: 'activity-history/(.*)',
                                        method: RequestMethod.ALL,
                                }
                        );
        }
}
