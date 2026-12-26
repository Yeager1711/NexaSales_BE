import {
        Injectable,
        UnauthorizedException,
        ForbiddenException,
        InternalServerErrorException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { Users } from '../../../entities/user.entity';
import { LoginDto } from '../dto/login.dto';

@Injectable()
export class AuthUserService {
        constructor(
                @InjectRepository(Users)
                private readonly userRepository: Repository<Users>,
                private readonly jwtService: JwtService
        ) {}

        async validateUser(loginDto: LoginDto) {
                const email = loginDto.email.trim().toLowerCase();

                const user = await this.userRepository.findOne({
                        where: { email },
                        relations: ['role'],
                });

                if (!user) {
                        throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
                }

                if (!user.isActive) {
                        throw new ForbiddenException('Tài khoản hiện đang bị vô hiệu hóa');
                }

                const isPasswordValid = await bcrypt.compare(loginDto.password, user.passwordHash);

                if (!isPasswordValid) {
                        throw new UnauthorizedException('Email hoặc mật khẩu không đúng');
                }

                if (!user.role) {
                        throw new InternalServerErrorException('Tài khoản chưa được gán vai trò');
                }

                // Cập nhật thời gian đăng nhập gần nhất
                await this.userRepository.update(user.userId, {
                        lastLoginAt: new Date(),
                });

                const payload = {
                        userId: user.userId,
                        email: user.email,
                        roleId: user.role.roleId,
                        roleName: user.role.roleName,
                };

                const accessToken = await this.jwtService.signAsync(payload);

                const userResponse = {
                        user_id: user.userId,
                        email: user.email,
                        full_name: user.fullName,
                        phone: user.phone,
                        is_active: user.isActive,
                        last_login_at: new Date(),
                        role: {
                                role_id: user.role.roleId,
                                role_name: user.role.roleName,
                        },
                        created_at: user.createdAt,
                        updated_at: user.updatedAt,
                };

                return {
                        message: 'Đăng nhập thành công',
                        accessToken,
                        user: userResponse,
                };
        }
}
