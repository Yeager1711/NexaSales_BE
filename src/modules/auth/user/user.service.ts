import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Users } from '../../../entities/user.entity';

@Injectable()
export class UserService {
        constructor(
                @InjectRepository(Users)
                private readonly userRepository: Repository<Users>
        ) {}

        async getUserProfile(userId: string) {
                const user = await this.userRepository.findOne({
                        where: {
                                userId,
                        },
                        relations: {
                                role: true,
                        },
                });

                if (!user) {
                        throw new NotFoundException('Không tìm thấy thông tin tài khoản');
                }

                return {
                        message: 'Lấy thông tin tài khoản thành công',
                        user: {
                                user_id: user.userId,
                                full_name: user.fullName,
                                email: user.email,
                                phone: user.phone,
                                is_active: user.isActive,
                                last_login_at: user.lastLoginAt,
                                role: user.role
                                        ? {
                                                  role_id: user.role.roleId,
                                                  role_name: user.role.roleName,
                                          }
                                        : null,
                                created_at: user.createdAt,
                                updated_at: user.updatedAt,
                        },
                };
        }
}
