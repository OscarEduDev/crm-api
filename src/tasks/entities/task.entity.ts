import { Exclude } from "class-transformer";
import { Column, DeleteDateColumn, Entity, JoinColumn, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

import { User } from "src/auth/entities/user.entity";

@Entity('tasks')
export class Task {

    @PrimaryGeneratedColumn()
    id: number;

    @Column({ length: 100 })
    title: string;

    @Column({ default: false })
    is_completed: boolean;


    @DeleteDateColumn({ nullable: true }) 
    deleted_at?: Date;

    @ManyToOne(() => User, (user) => user.tasks, { onDelete: 'CASCADE' })
    @JoinColumn({ name: 'user_id' })
    user: User;

    @Exclude()
    @Column()
    user_id: number;
}