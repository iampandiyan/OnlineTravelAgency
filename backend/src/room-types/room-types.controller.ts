import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  UploadedFiles,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { FilesInterceptor } from '@nestjs/platform-express';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../entities/user.entity';
import { RoomTypesService } from './room-types.service';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';
import { roomImagesMulterOptions } from '../common/multer.config';

@Controller('room-types')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HOTEL_PARTNER)
export class RoomTypesController {
  constructor(private roomTypesService: RoomTypesService) {}

  @Post(':hotelId')
  create(
    @Param('hotelId') hotelId: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateRoomTypeDto,
  ) {
    return this.roomTypesService.create(hotelId, user.sub, dto);
  }

  @Get('hotel/:hotelId')
  findByHotel(
    @Param('hotelId') hotelId: string,
    @CurrentUser() user: JwtPayload,
  ) {
    return this.roomTypesService.findByHotel(hotelId, user.sub);
  }

  @Post(':id/images')
  @UseInterceptors(FilesInterceptor('images', 10, roomImagesMulterOptions))
  addImages(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
    @UploadedFiles() files: Express.Multer.File[],
  ) {
    const paths = files.map((f) => `/uploads/rooms/${f.filename}`);
    return this.roomTypesService.addImages(id, user.sub, paths);
  }
}
