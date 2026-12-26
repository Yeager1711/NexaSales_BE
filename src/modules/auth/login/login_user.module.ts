import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { JwtModule } from '@nestjs/jwt';
import { PassportModule } from '@nestjs/passport';
import { ConfigModule, ConfigService } from '@nestjs/config';

import { Users } from '../../../entities/user.entity';
import { AuthUserController } from './login_user.controller';
import { AuthUserService } from './login_user.service';
import { JwtStrategy } from './jwt.strategy';

@Module({
        imports: [
                ConfigModule,
                TypeOrmModule.forFeature([Users]),
                PassportModule.register({
                        defaultStrategy: 'jwt',
                }),
                JwtModule.registerAsync({
                        imports: [ConfigModule],
                        inject: [ConfigService],
                        useFactory: (configService: ConfigService) => {
                                const secret = configService.get<string>('JWT_SECRET');

                                if (!secret) {
                                        throw new Error('JWT_SECRET chưa được cấu hình');
                                }

                                return {
                                        secret,
                                        signOptions: {
                                                expiresIn: '1d',
                                        },
                                };
                        },
                }),
        ],
        controllers: [AuthUserController],
        providers: [AuthUserService, JwtStrategy],
        exports: [AuthUserService, JwtModule, PassportModule],
})
export class AuthUserLoginModule {}
