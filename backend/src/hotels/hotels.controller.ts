import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UseGuards,
} from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../entities/user.entity';
import { HotelsService } from './hotels.service';
import { CreateHotelDto } from './dto/create-hotel.dto';

@Controller('hotels')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HOTEL_PARTNER)
export class HotelsController {
  constructor(private hotelsService: HotelsService) {}

  @Post()
  create(@CurrentUser() user: JwtPayload, @Body() dto: CreateHotelDto) {
    return this.hotelsService.create(user.sub, dto);
  }

  @Get('my-hotels')
  myHotels(@CurrentUser() user: JwtPayload) {
    return this.hotelsService.findMyHotels(user.sub);
  }

  @Get(':id')
  findOne(@Param('id') id: string, @CurrentUser() user: JwtPayload) {
    return this.hotelsService.findOneForPartner(id, user.sub);
  }
}
