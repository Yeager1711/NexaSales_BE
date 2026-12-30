import { Controller, Get, Query, Req, UnauthorizedException, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';
import { ActivityHistoryService } from './activity-history.service';

interface AuthenticatedRequest extends Request {
        user?: {
                userId?: string;
                user_id?: string;
        };
}

@Controller('activity-history')
@UseGuards(AuthGuard('jwt'))
export class ActivityHistoryController {
        constructor(private readonly activityHistoryService: ActivityHistoryService) {}

        @Get('get-activity-history')
        async getActivityHistory(
                @Req() req: AuthenticatedRequest,
                @Query('page') page?: string,
                @Query('limit') limit?: string,
                @Query('type') type?: string,
                @Query('search') search?: string
        ) {
                const userId = req.user?.userId ?? req.user?.user_id;

                if (!userId) {
                        throw new UnauthorizedException('Không xác định được tài khoản đăng nhập.');
                }

                return this.activityHistoryService.getActivityHistory(userId, {
                        page,
                        limit,
                        type,
                        search,
                });
        }
}
