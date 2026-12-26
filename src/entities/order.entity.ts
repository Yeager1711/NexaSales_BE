import {
        Column,
        CreateDateColumn,
        Entity,
        Index,
        JoinColumn,
        ManyToOne,
        OneToMany,
        PrimaryColumn,
        UpdateDateColumn,
} from 'typeorm';

import { Users } from './user.entity';
import { Category } from './category.entity';
import { OrderStatusHistory } from './order-status-history.entity';

@Entity('orders')
@Index('IDX_orders_user_id', ['userId'])
@Index('IDX_orders_updated_by', ['updatedBy'])
@Index('IDX_orders_category_id', ['categoryId'])
@Index('IDX_orders_order_date', ['orderDate'])
@Index('IDX_orders_customer_name', ['customerName'])
@Index('IDX_orders_order_status', ['orderStatus'])
@Index('IDX_orders_payment_status', ['paymentStatus'])
export class Order {
        @PrimaryColumn({ type: 'varchar', length: 36, name: 'order_id' })
        orderId: string;

        @Column({
                type: 'varchar',
                length: 50,
                unique: true,
                name: 'order_code',
        })
        orderCode: string;

        // Người tạo đơn hàng
        @Column({ type: 'varchar', length: 36, name: 'user_id' })
        userId: string;

        // Người cập nhật đơn hàng gần nhất
        @Column({ type: 'varchar', length: 36, nullable: true, name: 'updated_by' })
        updatedBy: string | null;

        // Danh mục sản phẩm
        @Column({ type: 'varchar', length: 36, name: 'category_id' })
        categoryId: string;

        // Thông tin khách hàng
        @Column({ type: 'varchar', length: 150, name: 'customer_name' })
        customerName: string;

        @Column({ type: 'varchar', length: 20, nullable: true, name: 'customer_phone' })
        customerPhone: string | null;

        @Column({ type: 'text', nullable: true, name: 'customer_address' })
        customerAddress: string | null;

        // Số lượng
        @Column({ type: 'int' })
        quantity: number;

        // Giá vốn và giá bán
        @Column({
                type: 'decimal',
                precision: 15,
                scale: 2,
                default: 0,
                name: 'cost_price',
        })
        costPrice: string;

        @Column({
                type: 'decimal',
                precision: 15,
                scale: 2,
                default: 0,
                name: 'selling_price',
        })
        sellingPrice: string;

        // Tổng chi phí
        @Column({
                type: 'decimal',
                precision: 15,
                scale: 2,
                default: 0,
                name: 'total_cost',
        })
        totalCost: string;

        // Tổng doanh thu
        @Column({
                type: 'decimal',
                precision: 15,
                scale: 2,
                default: 0,
                name: 'total_revenue',
        })
        totalRevenue: string;

        // Lợi nhuận
        @Column({
                type: 'decimal',
                precision: 15,
                scale: 2,
                default: 0,
        })
        profit: string;

        // Trạng thái đơn hàng
        @Column({
                type: 'varchar',
                length: 30,
                default: 'ordered',
                name: 'order_status',
        })
        orderStatus: string;

        // Trạng thái thu tiền
        @Column({
                type: 'varchar',
                length: 20,
                default: 'pending',
                name: 'payment_status',
        })
        paymentStatus: string;

        // Số tiền đã thu
        @Column({
                type: 'decimal',
                precision: 15,
                scale: 2,
                default: 0,
                name: 'collected_amount',
        })
        collectedAmount: string;

        // Ngày đặt hàng
        @Column({ type: 'date', name: 'order_date' })
        orderDate: string;

        @Column({ type: 'text', nullable: true })
        note: string | null;

        @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
        createdAt: Date;

        @UpdateDateColumn({ type: 'timestamp', nullable: true, name: 'updated_at' })
        updatedAt: Date | null;

        // Quan hệ người tạo đơn
        @ManyToOne(() => Users, (user) => user.createdOrders, {
                onDelete: 'RESTRICT',
        })
        @JoinColumn({ name: 'user_id', referencedColumnName: 'userId' })
        creator: Users;

        // Quan hệ người cập nhật đơn
        @ManyToOne(() => Users, (user) => user.updatedOrders, {
                nullable: true,
                onDelete: 'SET NULL',
        })
        @JoinColumn({ name: 'updated_by', referencedColumnName: 'userId' })
        updater: Users | null;

        // Quan hệ danh mục
        @ManyToOne(() => Category, (category) => category.orders, {
                onDelete: 'RESTRICT',
        })
        @JoinColumn({ name: 'category_id', referencedColumnName: 'categoryId' })
        category: Category;

        // Lịch sử trạng thái
        @OneToMany(() => OrderStatusHistory, (history) => history.order)
        statusHistories: OrderStatusHistory[];
}
