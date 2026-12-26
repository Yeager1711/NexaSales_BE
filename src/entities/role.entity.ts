import {
        Column,
        CreateDateColumn,
        Entity,
        OneToMany,
        PrimaryColumn,
        UpdateDateColumn,
} from 'typeorm';
import { Users } from './user.entity';

@Entity('roles')
export class Role {
        @PrimaryColumn({ type: 'varchar', length: 36, name: 'role_id' })
        roleId: string;

        @Column({ type: 'varchar', length: 50, unique: true, name: 'role_name' })
        roleName: string;

        @Column({ type: 'text', nullable: true })
        description: string | null;

        @CreateDateColumn({ type: 'timestamp', name: 'created_at' })
        createdAt: Date;

        @UpdateDateColumn({ type: 'timestamp', nullable: true, name: 'updated_at' })
        updatedAt: Date | null;

        @OneToMany(() => Users, (user) => user.role)
        users: Users[];
}
