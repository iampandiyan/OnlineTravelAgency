import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  OneToMany,
  JoinColumn,
  Index,
} from 'typeorm';
import { User } from './user.entity';
import { RoomType } from './room-type.entity';

@Entity('hotels')
@Index(['city'])
@Index(['partnerId'])
export class Hotel {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ length: 150 })
  name: string;

  @Column({ length: 100 })
  city: string;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  lat: number;

  @Column({ type: 'decimal', precision: 10, scale: 7, nullable: true })
  lng: number;

  @Column({ type: 'smallint', default: 3 })
  starRating: number;

  @Column({ type: 'text', nullable: true })
  policies: string;

  @Column({ nullable: true, length: 255 })
  address: string;

  @Column({ nullable: true, length: 500 })
  description: string;

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @Column()
  partnerId: string;

  @ManyToOne(() => User, (user) => user.hotels, { onDelete: 'RESTRICT' })
  @JoinColumn({ name: 'partnerId' })
  partner: User;

  @OneToMany(() => RoomType, (roomType) => roomType.hotel)
  roomTypes: RoomType[];

  @CreateDateColumn()
  createdAt: Date;
}
