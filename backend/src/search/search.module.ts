import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Hotel } from '../entities/hotel.entity';
import { RoomType } from '../entities/room-type.entity';
import { SearchController } from './search.controller';
import { SearchService } from './search.service';

@Module({
  imports: [TypeOrmModule.forFeature([Hotel, RoomType])],
  controllers: [SearchController],
  providers: [SearchService],
})
export class SearchModule {}
