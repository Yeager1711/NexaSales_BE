import {
        Body,
        Controller,
        Delete,
        Get,
        Param,
        Patch,
        Post,
        Req,
        UnauthorizedException,
        UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { Request } from 'express';

import { OrderService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

interface AuthenticatedRequest extends Request {
        user: {
                userId: string;
                email: string;
                roleCode: string;
        };
}

@Controller('orders')
@UseGuards(AuthGuard('jwt'))
export class OrderController {
        constructor(private readonly orderService: OrderService) {}

        @Get('get-all-orders')
        async getAllOrders(@Req() req: AuthenticatedRequest) {
                if (!req.user?.userId) {
                        throw new UnauthorizedException('Không thể xác định tài khoản đăng nhập');
                }

                return this.orderService.getAllOrders();
        }

        @Post('create-order')
        async createOrder(@Body() dto: CreateOrderDto, @Req() req: AuthenticatedRequest) {
                const userId = req.user?.userId;

                if (!userId) {
                        throw new UnauthorizedException('Không thể xác định tài khoản đăng nhập');
                }

                return this.orderService.createOrder(dto, userId);
        }

        @Delete('delete-order/:orderId')
        async deleteOrder(@Param('orderId') orderId: string, @Req() req: AuthenticatedRequest) {
                const userId = req.user?.userId;

                if (!userId) {
                        throw new UnauthorizedException('Không thể xác định tài khoản đăng nhập');
                }

                return this.orderService.deleteOrder(orderId, userId);
        }

        @Patch('update-status/:orderId')
        async updateOrderStatus(
                @Param('orderId') orderId: string,
                @Body() dto: UpdateOrderStatusDto,
                @Req() req: AuthenticatedRequest
        ) {
                const userId = req.user?.userId;

                if (!userId) {
                        throw new UnauthorizedException('Không thể xác định tài khoản đăng nhập');
                }

                return this.orderService.updateOrderStatus(orderId, dto, userId);
        }

        // Xác nhận đã thu tiền đơn hàng
        @Patch('confirm-payment/:orderId')
        async confirmOrderPayment(
                @Param('orderId') orderId: string,
                @Req() req: AuthenticatedRequest
        ) {
                const userId = req.user?.userId;

                if (!userId) {
                        throw new UnauthorizedException('Không thể xác định tài khoản đăng nhập');
                }

                return this.orderService.confirmOrderPayment(orderId, userId);
        }
}
