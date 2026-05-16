import { Controller, Get, Param, Query } from '@nestjs/common';
import { SearchService } from './search.service';

@Controller('search')
export class SearchController {
  constructor(private searchService: SearchService) {}

  // Public — no auth required
  @Get('hotels')
  searchHotels(
    @Query('city') city: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
    @Query('guests') guests: string,
  ) {
    return this.searchService.searchHotels(city, checkIn, checkOut, Number(guests));
  }

  @Get('hotels/:id')
  getHotelDetail(
    @Param('id') id: string,
    @Query('checkIn') checkIn: string,
    @Query('checkOut') checkOut: string,
    @Query('guests') guests: string,
  ) {
    return this.searchService.getHotelWithAvailability(
      id,
      checkIn,
      checkOut,
      Number(guests),
    );
  }
}
