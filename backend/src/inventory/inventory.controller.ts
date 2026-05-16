import { Body, Controller, Param, Post, UseGuards } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import type { JwtPayload } from '../auth/decorators/current-user.decorator';
import { UserRole } from '../entities/user.entity';
import { InventoryService } from './inventory.service';
import { BulkInventoryDto } from './dto/bulk-inventory.dto';

@Controller('inventory')
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles(UserRole.HOTEL_PARTNER)
export class InventoryController {
  constructor(private inventoryService: InventoryService) {}

  @Post(':roomTypeId/bulk')
  bulkSet(
    @Param('roomTypeId') roomTypeId: string,
    @CurrentUser() user: JwtPayload,
    @Body() dto: BulkInventoryDto,
  ) {
    return this.inventoryService.bulkSet(roomTypeId, user.sub, dto);
  }
}
