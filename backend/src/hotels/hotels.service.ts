import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Hotel } from '../entities/hotel.entity';
import { CreateHotelDto } from './dto/create-hotel.dto';

@Injectable()
export class HotelsService {
  constructor(
    @InjectRepository(Hotel)
    private hotelRepository: Repository<Hotel>,
  ) {}

  async create(partnerId: string, dto: CreateHotelDto): Promise<Hotel> {
    const hotel = this.hotelRepository.create({ ...dto, partnerId });
    return this.hotelRepository.save(hotel);
  }

  async findMyHotels(partnerId: string): Promise<Hotel[]> {
    return this.hotelRepository.find({
      where: { partnerId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneForPartner(id: string, partnerId: string): Promise<Hotel> {
    const hotel = await this.hotelRepository.findOne({
      where: { id, partnerId },
      relations: ['roomTypes'],
    });
    if (!hotel) throw new NotFoundException('Hotel not found');
    return hotel;
  }

  // Used internally by RoomTypesService — returns hotel only if partner owns it.
  async assertOwnership(hotelId: string, partnerId: string): Promise<Hotel> {
    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId, partnerId },
    });
    if (!hotel) throw new NotFoundException('Hotel not found');
    return hotel;
  }
}
