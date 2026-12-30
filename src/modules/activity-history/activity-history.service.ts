import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Brackets, Repository } from 'typeorm';
import { OrderStatusHistory } from '../../entities/order-status-history.entity';

interface ActivityHistoryQuery {
        page?: string;
        limit?: string;
        type?: string;
        search?: string;
}

@Injectable()
export class ActivityHistoryService {
        constructor(
                @InjectRepository(OrderStatusHistory)
                private readonly orderStatusHistoryRepository: Repository<OrderStatusHistory>
        ) {}

        async getActivityHistory(userId: string, query: ActivityHistoryQuery) {
                const page = Math.max(1, Number(query.page) || 1);
                const limit = Math.min(100, Math.max(1, Number(query.limit) || 20));
                const type = query.type || 'all';
                const search = query.search?.trim() || '';

                if (!['all', 'order', 'category'].includes(type)) {
                        throw new BadRequestException('Loại hoạt động không hợp lệ.');
                }

                const queryBuilder = this.orderStatusHistoryRepository
                        .createQueryBuilder('history')
                        .innerJoin('history.order', 'order')
                        .leftJoin('order.category', 'category')
                        .leftJoin('history.changedByUser', 'actor')
                        .addSelect([
                                'actor.userId',
                                'actor.fullName',
                                'category.categoryId',
                                'category.categoryName',
                        ])
                        .where('order.userId = :userId', { userId })
                        .orderBy('history.changedAt', 'DESC');

                if (type === 'category') {
                        queryBuilder.andWhere('1 = 0');
                }

                if (search) {
                        queryBuilder.andWhere(
                                new Brackets((qb) => {
                                        qb.where('order.orderCode LIKE :search', {
                                                search: `%${search}%`,
                                        })
                                                .orWhere('order.customerName LIKE :search', {
                                                        search: `%${search}%`,
                                                })
                                                .orWhere('category.categoryName LIKE :search', {
                                                        search: `%${search}%`,
                                                })
                                                .orWhere('actor.full_name LIKE :search', {
                                                        search: `%${search}%`,
                                                })
                                                .orWhere('history.note LIKE :search', {
                                                        search: `%${search}%`,
                                                });
                                })
                        );
                }

                const total = await queryBuilder.getCount();

                const histories = await queryBuilder
                        .skip((page - 1) * limit)
                        .take(limit)
                        .getMany();

                const activities = histories.map((history) => {
                        const order = history.order;
                        const actor = history.changedByUser;
                        const category = order?.category;

                        return {
                                historyId: history.historyId,
                                type: 'order',
                                actorName: actor?.fullName || 'Người dùng',
                                actorAvatar: null,
                                actionText: 'đã cập nhật trạng thái đơn hàng',
                                targetName: order?.orderCode || 'Đơn hàng',
                                targetCode: null,
                                oldStatus: history.oldStatus,
                                newStatus: history.newStatus,
                                note: history.note || null,
                                changedAt: history.changedAt,
                                customerName: order?.customerName || null,
                                categoryName: category?.categoryName || null,
                        };
                });

                return {
                        message: 'Lấy lịch sử hoạt động thành công.',
                        total,
                        page,
                        limit,
                        totalPages: Math.ceil(total / limit),
                        hasMore: page * limit < total,
                        activities,
                };
        }
}
