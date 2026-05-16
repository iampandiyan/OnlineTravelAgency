import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { RoomType } from '../entities/room-type.entity';
import { HotelsService } from '../hotels/hotels.service';
import { CreateRoomTypeDto } from './dto/create-room-type.dto';

@Injectable()
export class RoomTypesService {
  constructor(
    @InjectRepository(RoomType)
    private roomTypeRepository: Repository<RoomType>,
    private hotelsService: HotelsService,
  ) {}

  async create(
    hotelId: string,
    partnerId: string,
    dto: CreateRoomTypeDto,
  ): Promise<RoomType> {
    await this.hotelsService.assertOwnership(hotelId, partnerId);
    const roomType = this.roomTypeRepository.create({ ...dto, hotelId });
    return this.roomTypeRepository.save(roomType);
  }

  async findByHotel(hotelId: string, partnerId: string): Promise<RoomType[]> {
    await this.hotelsService.assertOwnership(hotelId, partnerId);
    return this.roomTypeRepository.find({
      where: { hotelId },
      order: { createdAt: 'ASC' },
    });
  }

  async addImages(
    id: string,
    partnerId: string,
    filePaths: string[],
  ): Promise<RoomType> {
    const roomType = await this.roomTypeRepository.findOne({
      where: { id },
      relations: ['hotel'],
    });
    if (!roomType) throw new NotFoundException('Room type not found');

    // Re-use assertOwnership so we get consistent 404 behaviour on ownership failures.
    await this.hotelsService.assertOwnership(roomType.hotelId, partnerId);

    roomType.images = [...(roomType.images ?? []), ...filePaths];
    return this.roomTypeRepository.save(roomType);
  }
}
