import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../entities/user.entity';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { VerifyPaymentDto } from './dto/verify-payment.dto';

@Controller('bookings')
@UseGuards(JwtAuthGuard, RolesGuard)
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  // ── GUEST routes ──────────────────────────────────────────────────────────

  @Post()
  @Roles(UserRole.GUEST)
  createBooking(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateBookingDto,
  ) {
    return this.bookingsService.createBooking(user.sub, dto);
  }

  @Post(':id/verify-payment')
  @Roles(UserRole.GUEST)
  verifyPayment(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: VerifyPaymentDto,
  ) {
    return this.bookingsService.verifyPayment(id, user.sub, dto);
  }

  @Get('my-trips')
  @Roles(UserRole.GUEST)
  myTrips(@CurrentUser() user: JwtPayload) {
    return this.bookingsService.getMyTrips(user.sub);
  }

  // ── HOTEL_PARTNER routes ──────────────────────────────────────────────────

  @Get('hotel/:hotelId')
  @Roles(UserRole.HOTEL_PARTNER)
  hotelBookings(
    @Param('hotelId') hotelId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.bookingsService.getHotelBookings(hotelId, user.sub);
  }
}
