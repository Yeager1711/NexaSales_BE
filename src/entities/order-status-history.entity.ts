import {
        Column,
        CreateDateColumn,
        Entity,
        Index,
        JoinColumn,
        ManyToOne,
        PrimaryColumn,
} from 'typeorm';

import { Order } from './order.entity';
import { Users } from './user.entity';

@Entity('order_status_history')
@Index('IDX_order_status_history_order_id', ['orderId'])
@Index('IDX_order_status_history_changed_by', ['changedBy'])
@Index('IDX_order_status_history_changed_at', ['changedAt'])
export class OrderStatusHistory {
        @PrimaryColumn({ type: 'varchar', length: 36, name: 'history_id' })
        historyId: string;

        @Column({ type: 'varchar', length: 36, name: 'order_id' })
        orderId: string;

        @Column({ type: 'varchar', length: 36, nullable: true, name: 'changed_by' })
        changedBy: string | null;

        @Column({ type: 'varchar', length: 30, nullable: true, name: 'old_status' })
        oldStatus: string | null;

        @Column({ type: 'varchar', length: 30, name: 'new_status' })
        newStatus: string;

        @Column({ type: 'text', nullable: true })
        note: string | null;

        @CreateDateColumn({ type: 'timestamp', name: 'changed_at' })
        changedAt: Date;

        @ManyToOne(() => Order, (order) => order.statusHistories, {
                onDelete: 'RESTRICT',
        })
        @JoinColumn({ name: 'order_id', referencedColumnName: 'orderId' })
        order: Order;

        @ManyToOne(() => Users, (user) => user.statusHistories, {
                nullable: true,
                onDelete: 'SET NULL',
        })
        @JoinColumn({ name: 'changed_by', referencedColumnName: 'userId' })
        changedByUser: Users | null;
}
