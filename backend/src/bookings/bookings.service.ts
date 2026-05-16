import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { randomUUID } from 'crypto';
import { Booking, BookingStatus } from '../entities/booking.entity';
import { RoomType } from '../entities/room-type.entity';
import { Inventory } from '../entities/inventory.entity';
import { HotelsService } from '../hotels/hotels.service';
import { countNights } from '../common/date.utils';
import { CreateBookingDto } from './dto/create-booking.dto';
import { PaymentStatus, VerifyPaymentDto } from './dto/verify-payment.dto';

@Injectable()
export class BookingsService {
  constructor(
    @InjectRepository(Booking)
    private bookingRepository: Repository<Booking>,
    @InjectRepository(RoomType)
    private roomTypeRepository: Repository<RoomType>,
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    private dataSource: DataSource,
    private hotelsService: HotelsService,
  ) {}

  // ─── POST /bookings ───────────────────────────────────────────────────────
  async createBooking(
    guestId: string,
    dto: CreateBookingDto,
  ): Promise<{ booking: Booking; orderId: string }> {
    const nights = countNights(dto.checkIn, dto.checkOut);
    if (nights <= 0) {
      throw new BadRequestException('checkOut must be after checkIn');
    }

    // Price fetched server-side — never trust client
    const roomType = await this.roomTypeRepository.findOne({
      where: { id: dto.roomTypeId, isActive: true },
    });
    if (!roomType) throw new NotFoundException('Room type not found');

    // Pre-check: fast early rejection before the payment dialog opens.
    // Not race-safe on its own; the transaction in verifyPayment is the real guard.
    const availableNights = await this.inventoryRepository
      .createQueryBuilder('inv')
      .where('inv.roomTypeId = :rid', { rid: dto.roomTypeId })
      .andWhere('inv.date >= :checkIn', { checkIn: dto.checkIn })
      .andWhere('inv.date < :checkOut', { checkOut: dto.checkOut })
      .andWhere('inv.availableCount > 0')
      .getCount();

    if (availableNights < nights) {
      throw new ConflictException('Room is not available for all requested dates');
    }

    const totalAmount = Number(roomType.basePrice) * nights;

    const booking = await this.bookingRepository.save(
      this.bookingRepository.create({
        guestId,
        roomTypeId: dto.roomTypeId,
        checkInDate: dto.checkIn,
        checkOutDate: dto.checkOut,
        totalAmount,
        status: BookingStatus.PENDING,
      }),
    );

    return { booking, orderId: `order_mock_${randomUUID()}` };
  }

  // ─── POST /bookings/:id/verify-payment ───────────────────────────────────
  async verifyPayment(
    bookingId: string,
    guestId: string,
    dto: VerifyPaymentDto,
  ): Promise<Booking> {
    const booking = await this.bookingRepository.findOne({
      where: { id: bookingId, guestId },
    });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException('Booking is not awaiting payment');
    }

    if (dto.paymentStatus === PaymentStatus.FAILURE) {
      booking.status = BookingStatus.PAYMENT_FAILED;
      return this.bookingRepository.save(booking);
    }

    // SUCCESS: atomic decrement inside a transaction.
    // If any night is out of stock the UPDATE skips that row, affected < nights,
    // we throw ConflictException, and TypeORM rolls the whole transaction back.
    const nights = countNights(booking.checkInDate, booking.checkOutDate);

    return this.dataSource.transaction(async (manager) => {
      const result = await manager
        .createQueryBuilder()
        .update(Inventory)
        // Raw expression — column quoted because PostgreSQL folds unquoted camelCase
        .set({ availableCount: () => '"availableCount" - 1' })
        .where('"roomTypeId" = :rid', { rid: booking.roomTypeId })
        .andWhere('"date" >= :checkIn', { checkIn: booking.checkInDate })
        .andWhere('"date" < :checkOut', { checkOut: booking.checkOutDate })
        // Guard against going negative AND used as the oversell sentinel
        .andWhere('"availableCount" > 0')
        .execute();

      if (result.affected !== nights) {
        // Fewer rows updated than nights required — concurrent booking won the race.
        // Throwing here causes TypeORM to roll back, restoring any partial decrements.
        throw new ConflictException(
          'Room is no longer available for all requested dates',
        );
      }

      booking.status = BookingStatus.CONFIRMED;
      booking.paymentReference = `pay_mock_${randomUUID()}`;
      return manager.save(Booking, booking);
    });
  }

  // ─── GET /bookings/my-trips ───────────────────────────────────────────────
  async getMyTrips(guestId: string): Promise<Booking[]> {
    return this.bookingRepository.find({
      where: { guestId },
      relations: ['roomType', 'roomType.hotel'],
      order: { createdAt: 'DESC' },
    });
  }

  // ─── GET /bookings/hotel/:hotelId ─────────────────────────────────────────
  async getHotelBookings(hotelId: string, partnerId: string): Promise<Booking[]> {
    // Throws 404 if hotel doesn't exist or isn't owned by this partner
    await this.hotelsService.assertOwnership(hotelId, partnerId);

    return this.bookingRepository
      .createQueryBuilder('booking')
      .innerJoinAndSelect('booking.roomType', 'roomType')
      .leftJoinAndSelect('booking.guest', 'guest')
      .where('roomType.hotelId = :hotelId', { hotelId })
      .orderBy('booking.createdAt', 'DESC')
      .getMany();
  }
}
