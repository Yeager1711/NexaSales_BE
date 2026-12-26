import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { Users } from '../../../entities/user.entity';
import { Role } from '../../../entities/role.entity';

@Module({
        imports: [TypeOrmModule.forFeature([Users, Role])],
        controllers: [AuthController],
        providers: [AuthService],
        exports: [AuthService],
})
export class AuthModule {}
