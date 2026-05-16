import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Inventory } from '../entities/inventory.entity';
import { RoomType } from '../entities/room-type.entity';
import { generateDateRange } from '../common/date.utils';
import { BulkInventoryDto } from './dto/bulk-inventory.dto';

@Injectable()
export class InventoryService {
  constructor(
    @InjectRepository(Inventory)
    private inventoryRepository: Repository<Inventory>,
    @InjectRepository(RoomType)
    private roomTypeRepository: Repository<RoomType>,
  ) {}

  async bulkSet(
    roomTypeId: string,
    partnerId: string,
    dto: BulkInventoryDto,
  ): Promise<{ dates: number; message: string }> {
    if (new Date(dto.startDate) > new Date(dto.endDate)) {
      throw new BadRequestException('startDate must be before or equal to endDate');
    }
    if (dto.availableCount < 0) {
      throw new BadRequestException('availableCount must be >= 0');
    }

    // Load room type with hotel to verify ownership in one query
    const roomType = await this.roomTypeRepository.findOne({
      where: { id: roomTypeId },
      relations: ['hotel'],
    });
    if (!roomType) throw new NotFoundException('Room type not found');

    // Return 404 (not 403) to avoid leaking whether the resource exists
    if (roomType.hotel.partnerId !== partnerId) {
      throw new NotFoundException('Room type not found');
    }

    const dates = generateDateRange(dto.startDate, dto.endDate);

    const rows = dates.map((date) => ({
      roomTypeId,
      date,
      availableCount: dto.availableCount,
      totalCount: dto.availableCount,
    }));

    // Single INSERT … ON CONFLICT (roomTypeId, date) DO UPDATE
    await this.inventoryRepository.upsert(rows, {
      conflictPaths: ['roomTypeId', 'date'],
      skipUpdateIfNoValuesChanged: true,
    });

    return {
      dates: dates.length,
      message: `Inventory set for ${dates.length} date(s) starting ${dto.startDate}`,
    };
  }
}
