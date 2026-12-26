import { Controller, Get, UseGuards, Req, UnauthorizedException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { UserService } from './user.service';

interface AuthenticatedRequest extends Request {
        user: {
                userId: string;
                email: string;
                roleCode: string;
        };
}

@Controller('users')
@UseGuards(AuthGuard('jwt'))
export class UserController {
        constructor(private readonly userService: UserService) {}

        @Get('profile')
        async getUserProfile(@Req() req: AuthenticatedRequest) {
                const userId = req.user?.userId;

                if (!userId) {
                        throw new UnauthorizedException('Không thể xác định tài khoản đăng nhập');
                }

                return this.userService.getUserProfile(userId);
        }
}
