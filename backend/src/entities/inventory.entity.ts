import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
  Index,
  Unique,
} from 'typeorm';
import { RoomType } from './room-type.entity';

@Entity('inventory')
@Unique(['roomTypeId', 'date'])
@Index(['roomTypeId', 'date'])
export class Inventory {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  roomTypeId: string;

  @ManyToOne(() => RoomType, (roomType) => roomType.inventories, {
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'roomTypeId' })
  roomType: RoomType;

  @Column({ type: 'date' })
  date: string;

  @Column({ type: 'smallint', default: 0 })
  availableCount: number;

  @Column({ type: 'smallint', default: 0 })
  totalCount: number;
}
