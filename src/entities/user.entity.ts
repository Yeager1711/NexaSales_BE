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

import { Role } from './role.entity';
import { Order } from './order.entity';
import { OrderStatusHistory } from './order-status-history.entity';

@Entity('users')
@Index('IDX_users_role_id', ['roleId'])
export class Users {
        @PrimaryColumn({ type: 'varchar', length: 36, name: 'user_id' })
        userId: string;

        @Column({ type: 'varchar', length: 36, name: 'role_id' })
        roleId: string;

        @Column({ type: 'varchar', length: 150, unique: true })
        email: string;

        @Column({ type: 'varchar', length: 255, name: 'password_hash' })
        passwordHash: string;

        @Column({ type: 'varchar', length: 150, name: 'full_name' })
        fullName: string;

        @Column({ type: 'varchar', length: 20, nullable: true })
        phone: string | null;

        @Column({ type: 'boolean', default: true, name: 'is_active' })
        isActive: boolean;

        @Column({ type: 'timestamp', nullable: true, name: 'last_login_at' })
        lastLoginAt: Date | null;

        @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
        createdAt: Date;

        @UpdateDateColumn({ type: 'timestamp', nullable: true, name: 'updated_at' })
        updatedAt: Date | null;

        @ManyToOne(() => Role, (role) => role.users, {
                onDelete: 'RESTRICT',
        })
        @JoinColumn({ name: 'role_id', referencedColumnName: 'roleId' })
        role: Role;

        @OneToMany(() => Order, (order) => order.creator)
        createdOrders: Order[];

        @OneToMany(() => Order, (order) => order.updater)
        updatedOrders: Order[];

        @OneToMany(() => OrderStatusHistory, (history) => history.changedByUser)
        statusHistories: OrderStatusHistory[];
}
