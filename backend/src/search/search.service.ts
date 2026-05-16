import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { In, Repository } from 'typeorm';
import { Hotel } from '../entities/hotel.entity';
import { RoomType } from '../entities/room-type.entity';
import { countNights } from '../common/date.utils';

// Shape returned by the list search endpoint
export interface HotelSearchResult extends Hotel {
  minPrice: number;
  coverImage: string | null;
}

// Raw row from the availability QueryBuilder (getRawMany keys use alias_property pattern)
interface AvailableRtRaw {
  rt_id: string;
  rt_hotelId: string;
  rt_basePrice: string; // decimal comes back as string from pg driver
  rt_images: string[] | null;
}

@Injectable()
export class SearchService {
  constructor(
    @InjectRepository(Hotel)
    private hotelRepository: Repository<Hotel>,
    @InjectRepository(RoomType)
    private roomTypeRepository: Repository<RoomType>,
  ) {}

  // ─── Shared QueryBuilder for available room types ─────────────────────────
  // Joins inventory and groups by rt.id, requiring COUNT = exact nights so
  // every night in the stay must have availableCount > 0.
  private availableRtQb(checkIn: string, checkOut: string, guests: number, nights: number) {
    return this.roomTypeRepository
      .createQueryBuilder('rt')
      .innerJoin('rt.inventories', 'inv')
      .where('rt.isActive = :rtActive', { rtActive: true })
      .andWhere('rt.capacity >= :guests', { guests })
      .andWhere('inv.date >= :checkIn', { checkIn })
      .andWhere('inv.date < :checkOut', { checkOut })
      .andWhere('inv.availableCount > 0')
      .groupBy('rt.id')
      .having('COUNT(inv.id) = :nights', { nights });
  }

  // ─── GET /search/hotels ───────────────────────────────────────────────────
  async searchHotels(
    city: string,
    checkIn: string,
    checkOut: string,
    guests: number,
  ): Promise<HotelSearchResult[]> {
    const nights = countNights(checkIn, checkOut);
    if (nights <= 0) throw new BadRequestException('checkOut must be after checkIn');

    // Partial select (id, hotelId, basePrice, images) + city filter via hotel join.
    // getRawMany() keys: alias_propertyName → rt_id, rt_hotelId, rt_basePrice, rt_images
    const rawRts: AvailableRtRaw[] = await this.availableRtQb(checkIn, checkOut, guests, nights)
      .innerJoin('rt.hotel', 'hotel')
      .andWhere('hotel.city ILIKE :city', { city })
      .andWhere('hotel.isActive = :hotelActive', { hotelActive: true })
      .select('rt.id')
      .addSelect('rt.hotelId')
      .addSelect('rt.basePrice')
      .addSelect('rt.images')
      .getRawMany<AvailableRtRaw>();

    if (rawRts.length === 0) return [];

    // Aggregate min price and first cover image per hotel in TypeScript
    const hotelMeta = new Map<string, { minPrice: number; coverImage: string | null }>();
    for (const row of rawRts) {
      const price = Number(row.rt_basePrice);
      const images = row.rt_images;
      const existing = hotelMeta.get(row.rt_hotelId);
      if (!existing) {
        hotelMeta.set(row.rt_hotelId, {
          minPrice: price,
          coverImage: images?.[0] ?? null,
        });
      } else {
        if (price < existing.minPrice) existing.minPrice = price;
        if (!existing.coverImage && images?.[0]) existing.coverImage = images[0];
      }
    }

    const hotelIds = [...hotelMeta.keys()];
    const hotels = await this.hotelRepository.find({
      where: { id: In(hotelIds) },
      order: { starRating: 'DESC', name: 'ASC' },
    });

    return hotels.map((hotel) => ({
      ...hotel,
      minPrice: hotelMeta.get(hotel.id)!.minPrice,
      coverImage: hotelMeta.get(hotel.id)!.coverImage ?? null,
    }));
  }

  // ─── GET /search/hotels/:id ───────────────────────────────────────────────
  async getHotelWithAvailability(
    hotelId: string,
    checkIn: string,
    checkOut: string,
    guests: number,
  ): Promise<Hotel & { availableRoomTypes: RoomType[] }> {
    const nights = countNights(checkIn, checkOut);
    if (nights <= 0) throw new BadRequestException('checkOut must be after checkIn');

    const hotel = await this.hotelRepository.findOne({
      where: { id: hotelId, isActive: true },
    });
    if (!hotel) throw new NotFoundException('Hotel not found');

    // Full entity load — no explicit .select() so all room type columns are fetched.
    // GROUP BY rt.id is valid for full-row select because id is the primary key
    // (PostgreSQL functional dependency rule).
    const availableRoomTypes = await this.availableRtQb(checkIn, checkOut, guests, nights)
      .andWhere('rt.hotelId = :hotelId', { hotelId })
      .orderBy('rt.basePrice', 'ASC')
      .getMany();

    return { ...hotel, availableRoomTypes };
  }
}
