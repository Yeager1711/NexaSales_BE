import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { OrderController } from './orders.controller';
import { OrderService } from './orders.service';

import { Users } from '../../entities/user.entity';
import { Category } from '../../entities/category.entity';
import { Order } from '../../entities/order.entity';
import { OrderStatusHistory } from '../../entities/order-status-history.entity';

@Module({
        imports: [TypeOrmModule.forFeature([Users, Category, Order, OrderStatusHistory])],
        controllers: [OrderController],
        providers: [OrderService],
        exports: [OrderService],
})
export class OrderModule {}
