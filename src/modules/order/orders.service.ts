import {
        BadRequestException,
        Injectable,
        InternalServerErrorException,
        NotFoundException,
} from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource, EntityManager } from 'typeorm';
import { randomUUID } from 'crypto';

import { CreateOrderDto } from './dto/create-order.dto';

import { Category } from '../../entities/category.entity';
import { Order } from '../../entities/order.entity';
import { OrderStatusHistory } from '../../entities/order-status-history.entity';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
@Injectable()
export class OrderService {
        constructor(
                @InjectDataSource()
                private readonly dataSource: DataSource
        ) {}

        async createOrder(dto: CreateOrderDto, userId: string) {
                if (!userId) {
                        throw new BadRequestException('Không xác định được tài khoản tạo đơn');
                }

                const customerName = dto.customer_name?.trim();
                const customerPhone = dto.customer_phone?.trim() || null;
                const customerAddress = dto.customer_address?.trim() || null;

                if (!customerName) {
                        throw new BadRequestException('Tên khách hàng không được để trống');
                }

                if (!dto.category_id) {
                        throw new BadRequestException('Vui lòng chọn sản phẩm');
                }

                const quantity = Number(dto.quantity);
                const costPrice = Number(dto.cost_price);
                const sellingPrice = Number(dto.selling_price);

                if (!Number.isInteger(quantity) || quantity <= 0) {
                        throw new BadRequestException('Số lượng phải là số nguyên lớn hơn 0');
                }

                if (
                        !Number.isFinite(costPrice) ||
                        !Number.isFinite(sellingPrice) ||
                        costPrice < 0 ||
                        sellingPrice < 0
                ) {
                        throw new BadRequestException('Giá vốn và giá bán không hợp lệ');
                }

                // Giữ nguyên ngày frontend gửi lên, không chuyển đổi qua múi giờ
                const orderDate = dto.order_date;

                if (typeof orderDate !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(orderDate)) {
                        throw new BadRequestException('Ngày đặt hàng phải có định dạng YYYY-MM-DD');
                }

                const [year, month, day] = orderDate.split('-').map(Number);
                const date = new Date(Date.UTC(year, month - 1, day));

                if (
                        date.getUTCFullYear() !== year ||
                        date.getUTCMonth() !== month - 1 ||
                        date.getUTCDate() !== day
                ) {
                        throw new BadRequestException('Ngày đặt hàng không hợp lệ');
                }

                const totalCost = Math.round(quantity * costPrice * 100) / 100;
                const totalRevenue = Math.round(quantity * sellingPrice * 100) / 100;
                const profit = Math.round((totalRevenue - totalCost) * 100) / 100;

                try {
                        return await this.dataSource.transaction(async (manager) => {
                                const categoryRepository = manager.getRepository(Category);
                                const orderRepository = manager.getRepository(Order);
                                const historyRepository = manager.getRepository(OrderStatusHistory);

                                const category = await categoryRepository.findOne({
                                        where: {
                                                categoryId: dto.category_id,
                                                isActive: true,
                                        },
                                });

                                if (!category) {
                                        throw new NotFoundException(
                                                'Sản phẩm không tồn tại hoặc đã ngừng hoạt động'
                                        );
                                }

                                if (category.stockStatus === 'out_of_stock') {
                                        throw new BadRequestException(
                                                'Sản phẩm hiện đã hết hàng, không thể tạo đơn hàng'
                                        );
                                }

                                const orderCode = await this.generateOrderCode(manager, orderDate);

                                const order = orderRepository.create({
                                        orderId: randomUUID(),
                                        orderCode,
                                        userId,
                                        categoryId: category.categoryId,

                                        customerName,
                                        customerPhone,
                                        customerAddress,

                                        quantity,
                                        costPrice: costPrice.toFixed(2),
                                        sellingPrice: sellingPrice.toFixed(2),

                                        totalCost: totalCost.toFixed(2),
                                        totalRevenue: totalRevenue.toFixed(2),
                                        profit: profit.toFixed(2),

                                        orderStatus: 'ordered',
                                        paymentStatus: 'pending',
                                        collectedAmount: '0.00',

                                        // Lưu trực tiếp ngày người dùng đã chọn
                                        orderDate: orderDate,

                                        note: dto.note?.trim() || null,
                                });

                                const savedOrder = await orderRepository.save(order);

                                const history = historyRepository.create({
                                        historyId: randomUUID(),
                                        orderId: savedOrder.orderId,
                                        changedBy: userId,
                                        oldStatus: null,
                                        newStatus: 'ordered',
                                        changedAt: this.getVietnamDateTime(),
                                        note: 'Tạo đơn hàng mới.',
                                });

                                await historyRepository.save(history);

                                return {
                                        message: 'Tạo đơn hàng thành công',
                                        order: {
                                                order_id: savedOrder.orderId,
                                                order_code: savedOrder.orderCode,

                                                category: {
                                                        category_id: category.categoryId,
                                                        category_name: category.categoryName,
                                                        stock_status: category.stockStatus,
                                                },

                                                customer: {
                                                        customer_name: savedOrder.customerName,
                                                        customer_phone: savedOrder.customerPhone,
                                                        customer_address:
                                                                savedOrder.customerAddress,
                                                },

                                                quantity: savedOrder.quantity,
                                                cost_price: Number(savedOrder.costPrice),
                                                selling_price: Number(savedOrder.sellingPrice),

                                                total_cost: Number(savedOrder.totalCost),
                                                total_revenue: Number(savedOrder.totalRevenue),
                                                profit: Number(savedOrder.profit),

                                                order_status: savedOrder.orderStatus,
                                                payment_status: savedOrder.paymentStatus,
                                                collected_amount: Number(
                                                        savedOrder.collectedAmount
                                                ),

                                                // Trả về đúng ngày đã lưu, không format qua Date
                                                order_date: savedOrder.orderDate,

                                                note: savedOrder.note,
                                                created_at: savedOrder.createdAt,
                                        },
                                };
                        });
                } catch (error) {
                        if (
                                error instanceof BadRequestException ||
                                error instanceof NotFoundException
                        ) {
                                throw error;
                        }

                        console.error('[OrderService.createOrder]', error);

                        throw new InternalServerErrorException(
                                'Không thể tạo đơn hàng. Vui lòng kiểm tra dữ liệu và thử lại.'
                        );
                }
        }

        private async generateOrderCode(
                manager: EntityManager,
                orderDate: string
        ): Promise<string> {
                const datePart = orderDate.replace(/-/g, '');

                for (let attempt = 0; attempt < 5; attempt++) {
                        const suffix = randomUUID().replace(/-/g, '').slice(0, 6).toUpperCase();

                        const orderCode = `ORD-${datePart}-${suffix}`;

                        const existing = await manager.getRepository(Order).findOne({
                                where: { orderCode },
                                select: { orderId: true },
                        });

                        if (!existing) {
                                return orderCode;
                        }
                }

                throw new InternalServerErrorException('Không thể tạo mã đơn hàng');
        }

        async getAllOrders() {
                try {
                        const orderRepository = this.dataSource.getRepository(Order);

                        const orders = await orderRepository.find({
                                relations: {
                                        category: true,
                                        statusHistories: true,
                                },
                                order: {
                                        orderDate: 'DESC',
                                        createdAt: 'DESC',
                                },
                        });

                        const formattedOrders = orders.map((order) => {
                                const isOrdered = order.orderStatus === 'ordered';

                                const isCategoryOutOfStock =
                                        order.category?.stockStatus === 'out_of_stock';

                                const displayOrderStatus =
                                        isOrdered && isCategoryOutOfStock
                                                ? 'out-of-stock'
                                                : order.orderStatus;

                                return {
                                        order_id: order.orderId,
                                        order_code: order.orderCode,

                                        user_id: order.userId,
                                        updated_by: order.updatedBy,

                                        category: {
                                                category_id:
                                                        order.category?.categoryId ??
                                                        order.categoryId,
                                                category_name:
                                                        order.category?.categoryName ??
                                                        'Không xác định',
                                                stock_status: order.category?.stockStatus ?? null,
                                        },

                                        customer: {
                                                customer_name: order.customerName,
                                                customer_phone: order.customerPhone,
                                                customer_address: order.customerAddress,
                                        },

                                        quantity: Number(order.quantity),

                                        cost_price: Number(order.costPrice),
                                        selling_price: Number(order.sellingPrice),

                                        total_cost: Number(order.totalCost),
                                        total_revenue: Number(order.totalRevenue),
                                        profit: Number(order.profit),

                                        order_status: displayOrderStatus,
                                        payment_status: order.paymentStatus,
                                        collected_amount: Number(order.collectedAmount),

                                        order_date: order.orderDate,
                                        note: order.note,

                                        created_at: order.createdAt,
                                        updated_at: order.updatedAt,

                                        status_histories: [...(order.statusHistories ?? [])]
                                                .sort((a, b) =>
                                                        String(a.changedAt).localeCompare(
                                                                String(b.changedAt)
                                                        )
                                                )
                                                .map((history) => ({
                                                        history_id: history.historyId,
                                                        changed_by: history.changedBy,
                                                        old_status: history.oldStatus,
                                                        new_status: history.newStatus,
                                                        note: history.note,
                                                        changed_at: history.changedAt,
                                                })),
                                };
                        });

                        return {
                                message: 'Lấy danh sách đơn hàng thành công',
                                total: formattedOrders.length,
                                orders: formattedOrders,
                        };
                } catch (error) {
                        console.error('[OrderService.getAllOrders]', error);

                        throw new InternalServerErrorException(
                                'Không thể tải danh sách đơn hàng. Vui lòng thử lại.'
                        );
                }
        }

        async deleteOrder(orderId: string, userId: string) {
                if (!userId) {
                        throw new BadRequestException('Không xác định được tài khoản đăng nhập');
                }

                if (!orderId?.trim()) {
                        throw new BadRequestException('Mã đơn hàng không hợp lệ');
                }

                try {
                        return await this.dataSource.transaction(async (manager) => {
                                const orderRepository = manager.getRepository(Order);
                                const historyRepository = manager.getRepository(OrderStatusHistory);

                                const order = await orderRepository.findOne({
                                        where: {
                                                orderId: orderId.trim(),
                                        },
                                });

                                if (!order) {
                                        throw new NotFoundException(
                                                'Đơn hàng không tồn tại hoặc đã bị xóa'
                                        );
                                }

                                // Xóa lịch sử trạng thái trước
                                await historyRepository.delete({
                                        orderId: order.orderId,
                                });

                                // Xóa đơn hàng
                                await orderRepository.delete({
                                        orderId: order.orderId,
                                });

                                return {
                                        message: 'Xóa đơn hàng thành công',
                                        order: {
                                                order_id: order.orderId,
                                                order_code: order.orderCode,
                                        },
                                };
                        });
                } catch (error) {
                        if (
                                error instanceof BadRequestException ||
                                error instanceof NotFoundException
                        ) {
                                throw error;
                        }

                        console.error('[OrderService.deleteOrder]', error);

                        throw new InternalServerErrorException(
                                'Không thể xóa đơn hàng. Vui lòng thử lại.'
                        );
                }
        }

        private getVietnamDateTime(): string {
                return new Intl.DateTimeFormat('sv-SE', {
                        timeZone: 'Asia/Ho_Chi_Minh',
                        year: 'numeric',
                        month: '2-digit',
                        day: '2-digit',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                        hourCycle: 'h23',
                })
                        .format(new Date())
                        .replace('T', ' ');
        }

        async updateOrderStatus(orderId: string, dto: UpdateOrderStatusDto, userId: string) {
                if (!userId) {
                        throw new BadRequestException('Không xác định được tài khoản đăng nhập');
                }

                if (!orderId?.trim()) {
                        throw new BadRequestException('Mã đơn hàng không hợp lệ');
                }

                const validTransitions: Record<string, string> = {
                        ordered: 'shipping',
                        shipping: 'received',
                        received: 'distributed',
                        distributed: 'completed',
                };

                try {
                        return await this.dataSource.transaction(async (manager) => {
                                const orderRepository = manager.getRepository(Order);
                                const historyRepository = manager.getRepository(OrderStatusHistory);

                                const order = await orderRepository.findOne({
                                        where: {
                                                orderId: orderId.trim(),
                                        },
                                        lock: {
                                                mode: 'pessimistic_write',
                                        },
                                });

                                if (!order) {
                                        throw new NotFoundException(
                                                'Đơn hàng không tồn tại hoặc đã bị xóa'
                                        );
                                }

                                if (order.userId !== userId) {
                                        throw new BadRequestException(
                                                'Bạn không có quyền cập nhật đơn hàng này'
                                        );
                                }

                                const oldStatus = order.orderStatus;
                                const newStatus = dto.order_status;

                                if (oldStatus === 'out-of-stock') {
                                        throw new BadRequestException(
                                                'Đơn hàng đã hết hàng, không thể cập nhật trạng thái'
                                        );
                                }

                                if (oldStatus === 'completed') {
                                        throw new BadRequestException(
                                                'Đơn hàng đã hoàn tất, không thể cập nhật thêm'
                                        );
                                }

                                const expectedStatus = validTransitions[oldStatus];

                                if (!expectedStatus || expectedStatus !== newStatus) {
                                        throw new BadRequestException(
                                                `Không thể chuyển trạng thái từ "${oldStatus}" sang "${newStatus}"`
                                        );
                                }

                                if (newStatus === 'completed' && order.paymentStatus !== 'paid') {
                                        throw new BadRequestException(
                                                'Vui lòng thu tiền đơn hàng trước khi chuyển sang Hoàn tất'
                                        );
                                }

                                order.orderStatus = newStatus as typeof order.orderStatus;
                                order.updatedBy = userId;

                                const savedOrder = await orderRepository.save(order);

                                const changedAt = this.getVietnamDateTime();

                                console.log('[TIME DEBUG]', {
                                        vietnamTime: changedAt,
                                        utcTime: new Date().toISOString(),
                                });

                                const history = historyRepository.create({
                                        historyId: randomUUID(),
                                        orderId: savedOrder.orderId,
                                        changedBy: userId,
                                        oldStatus,
                                        newStatus,
                                        changedAt,
                                        note:
                                                dto.note?.trim() ||
                                                `Cập nhật trạng thái: ${oldStatus} → ${newStatus}.`,
                                });

                                console.log('[BEFORE SAVE]', history.changedAt);

                                const savedHistory = await historyRepository.save(history);

                                console.log('[AFTER SAVE]', savedHistory.changedAt);

                                return {
                                        message: 'Cập nhật trạng thái đơn hàng thành công',
                                        order: {
                                                order_id: savedOrder.orderId,
                                                order_code: savedOrder.orderCode,
                                                old_status: oldStatus,
                                                order_status: savedOrder.orderStatus,
                                                payment_status: savedOrder.paymentStatus,
                                                updated_by: savedOrder.updatedBy,
                                                updated_at: savedOrder.updatedAt,
                                        },
                                        history: {
                                                history_id: savedHistory.historyId,
                                                changed_by: savedHistory.changedBy,
                                                old_status: savedHistory.oldStatus,
                                                new_status: savedHistory.newStatus,
                                                note: savedHistory.note,
                                                changed_at: changedAt,
                                        },
                                };
                        });
                } catch (error) {
                        if (
                                error instanceof BadRequestException ||
                                error instanceof NotFoundException
                        ) {
                                throw error;
                        }

                        console.error('[OrderService.updateOrderStatus]', error);

                        throw new InternalServerErrorException(
                                'Không thể cập nhật trạng thái đơn hàng. Vui lòng thử lại.'
                        );
                }
        }
        // Xác nhận đã thu tiền đơn hàng
        async confirmOrderPayment(orderId: string, userId: string) {
                if (!userId) {
                        throw new BadRequestException('Không xác định được tài khoản đăng nhập');
                }

                if (!orderId?.trim()) {
                        throw new BadRequestException('Mã đơn hàng không hợp lệ');
                }

                try {
                        return await this.dataSource.transaction(async (manager) => {
                                const orderRepository = manager.getRepository(Order);

                                // Khóa đơn hàng để tránh xác nhận thanh toán đồng thời
                                const order = await orderRepository.findOne({
                                        where: {
                                                orderId: orderId.trim(),
                                        },
                                        lock: {
                                                mode: 'pessimistic_write',
                                        },
                                });

                                if (!order) {
                                        throw new NotFoundException(
                                                'Đơn hàng không tồn tại hoặc đã bị xóa'
                                        );
                                }

                                // Kiểm tra quyền sở hữu
                                if (order.userId !== userId) {
                                        throw new BadRequestException(
                                                'Bạn không có quyền xác nhận thanh toán đơn hàng này'
                                        );
                                }

                                // Chỉ được xác nhận thanh toán khi đã phân phối
                                if (order.orderStatus !== 'distributed') {
                                        throw new BadRequestException(
                                                'Chỉ có thể xác nhận thu tiền khi đơn hàng đã được phân phối'
                                        );
                                }

                                // Không cho phép xác nhận thanh toán nhiều lần
                                if (order.paymentStatus === 'paid') {
                                        throw new BadRequestException(
                                                'Đơn hàng này đã được xác nhận thu tiền trước đó'
                                        );
                                }

                                if (order.paymentStatus !== 'pending') {
                                        throw new BadRequestException(
                                                'Trạng thái thanh toán không hợp lệ'
                                        );
                                }

                                // Cập nhật trạng thái thanh toán
                                order.paymentStatus = 'paid';
                                order.collectedAmount = order.totalRevenue;
                                order.updatedBy = userId;

                                const savedOrder = await orderRepository.save(order);

                                return {
                                        message: 'Xác nhận thu tiền thành công',
                                        payment_status: savedOrder.paymentStatus,
                                        collected_amount: Number(savedOrder.collectedAmount),
                                        order: {
                                                order_id: savedOrder.orderId,
                                                order_code: savedOrder.orderCode,
                                                order_status: savedOrder.orderStatus,
                                                payment_status: savedOrder.paymentStatus,
                                                collected_amount: Number(
                                                        savedOrder.collectedAmount
                                                ),
                                                updated_by: savedOrder.updatedBy,
                                                updated_at: savedOrder.updatedAt,
                                        },
                                };
                        });
                } catch (error) {
                        if (
                                error instanceof BadRequestException ||
                                error instanceof NotFoundException
                        ) {
                                throw error;
                        }

                        console.error('[OrderService.confirmOrderPayment]', error);

                        throw new InternalServerErrorException(
                                'Không thể xác nhận thu tiền đơn hàng. Vui lòng thử lại.'
                        );
                }
        }
}
