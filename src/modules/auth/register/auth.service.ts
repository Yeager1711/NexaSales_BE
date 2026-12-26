import {
        Injectable,
        ConflictException,
        BadRequestException,
        InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { randomUUID } from 'crypto';

import { Users } from '../../../entities/user.entity';
import { Role } from '../../../entities/role.entity';
import { RegisterDto } from '../dto/register.dto';

@Injectable()
export class AuthService {
        constructor(
                @InjectRepository(Users)
                private readonly userRepository: Repository<Users>,

                @InjectRepository(Role)
                private readonly roleRepository: Repository<Role>
        ) {}

        async register(registerDto: RegisterDto) {
                const { full_name, email, password, confirmPassword } = registerDto;

                if (password !== confirmPassword) {
                        throw new BadRequestException('Mật khẩu và xác nhận mật khẩu không khớp');
                }

                const normalizedEmail = email.trim().toLowerCase();
                const normalizedName = full_name.trim();

                if (!normalizedName) {
                        throw new BadRequestException('Họ và tên không được để trống');
                }

                if (!normalizedEmail) {
                        throw new BadRequestException('Email không được để trống');
                }

                try {
                        return await this.userRepository.manager.transaction(async (manager) => {
                                const userRepo = manager.getRepository(Users);
                                const roleRepo = manager.getRepository(Role);

                                // Lấy vai trò ADMIN và khóa bản ghi
                                const adminRole = await roleRepo.findOne({
                                        where: { roleName: 'ADMIN' },
                                        lock: { mode: 'pessimistic_write' },
                                });

                                if (!adminRole) {
                                        throw new InternalServerErrorException(
                                                'Chưa khởi tạo vai trò ADMIN trong hệ thống'
                                        );
                                }

                                // Chỉ cho phép tạo tài khoản đầu tiên
                                const userCount = await userRepo.count();

                                if (userCount > 0) {
                                        throw new ConflictException(
                                                'Hệ thống đã có tài khoản quản trị. Không thể đăng ký thêm.'
                                        );
                                }

                                // Kiểm tra email
                                const existingUser = await userRepo.findOne({
                                        where: { email: normalizedEmail },
                                });

                                if (existingUser) {
                                        throw new ConflictException('Email đã được sử dụng');
                                }

                                // Mã hóa mật khẩu
                                const passwordHash = await bcrypt.hash(password, 12);

                                // Tạo tài khoản ADMIN
                                const user = userRepo.create({
                                        userId: randomUUID(),
                                        roleId: adminRole.roleId,
                                        email: normalizedEmail,
                                        passwordHash,
                                        fullName: normalizedName,
                                        isActive: true,
                                });

                                const savedUser = await userRepo.save(user);

                                const { passwordHash: _, ...userWithoutPassword } = savedUser;

                                return {
                                        message: 'Đăng ký tài khoản quản trị thành công',
                                        user: userWithoutPassword,
                                };
                        });
                } catch (error) {
                        if (
                                error instanceof ConflictException ||
                                error instanceof BadRequestException ||
                                error instanceof InternalServerErrorException
                        ) {
                                throw error;
                        }

                        if (
                                typeof error === 'object' &&
                                error !== null &&
                                'code' in error &&
                                error.code === 'ER_DUP_ENTRY'
                        ) {
                                throw new ConflictException('Email đã được sử dụng');
                        }

                        throw error;
                }
        }
}
