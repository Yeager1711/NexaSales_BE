import {
        Column,
        CreateDateColumn,
        Entity,
        OneToMany,
        PrimaryColumn,
        UpdateDateColumn,
} from 'typeorm';

import { Order } from './order.entity';

@Entity('categories')
export class Category {
        @PrimaryColumn({ type: 'varchar', length: 36, name: 'category_id' })
        categoryId: string;

        @Column({
                type: 'varchar',
                length: 150,
                unique: true,
                name: 'category_name',
        })
        categoryName: string;

        @Column({ type: 'text', nullable: true })
        description: string | null;

        @Column({ type: 'boolean', default: true, name: 'is_active' })
        isActive: boolean;

        @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
        createdAt: Date;

        @UpdateDateColumn({ type: 'timestamp', nullable: true, name: 'updated_at' })
        updatedAt: Date | null;

        @OneToMany(() => Order, (order) => order.category)
        orders: Order[];
}
