import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  OneToMany,
} from 'typeorm';
import { Hotel } from './hotel.entity';
import { Booking } from './booking.entity';

export enum UserRole {
  SUPER_ADMIN = 'SUPER_ADMIN',
  HOTEL_PARTNER = 'HOTEL_PARTNER',
  GUEST = 'GUEST',
}

@Entity('users')
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true, length: 20 })
  phone: string;

  @Column({ type: 'enum', enum: UserRole, default: UserRole.GUEST })
  role: UserRole;

  @Column({ nullable: true, length: 100 })
  name: string;

  @CreateDateColumn()
  createdAt: Date;

  @OneToMany(() => Hotel, (hotel) => hotel.partner)
  hotels: Hotel[];

  @OneToMany(() => Booking, (booking) => booking.guest)
  bookings: Booking[];
}
