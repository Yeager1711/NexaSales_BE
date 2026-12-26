import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { UserController } from './user.controller';
import { UserService } from './user.service';

import { Users } from '../../../entities/user.entity';
import { Role } from '../../../entities/role.entity';

import { AuthUserLoginModule } from '../login/login_user.module';

@Module({
        imports: [TypeOrmModule.forFeature([Users, Role]), AuthUserLoginModule],
        controllers: [UserController],
        providers: [UserService],
        exports: [UserService],
})
export class UserModule {}
