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
import { Hotel } from './hotel.entity';
import { Inventory } from './inventory.entity';
import { Booking } from './booking.entity';

@Entity('room_types')
@Index(['hotelId'])
export class RoomType {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  hotelId: string;

  @ManyToOne(() => Hotel, (hotel) => hotel.roomTypes, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'hotelId' })
  hotel: Hotel;

  @Column({ length: 100 })
  name: string;

  @Column({ type: 'smallint', default: 2 })
  capacity: number;

  @Column({ type: 'decimal', precision: 10, scale: 2 })
  basePrice: number;

  @Column({ type: 'jsonb', nullable: true })
  amenities: string[];

  @Column({ type: 'jsonb', nullable: true })
  images: string[];

  @Column({ type: 'boolean', default: true })
  isActive: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Inventory, (inventory) => inventory.roomType)
  inventories: Inventory[];

  @OneToMany(() => Booking, (booking) => booking.roomType)
  bookings: Booking[];
}
