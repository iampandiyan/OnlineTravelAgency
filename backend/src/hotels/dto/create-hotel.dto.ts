export class CreateHotelDto {
  name: string;
  city: string;
  lat?: number;
  lng?: number;
  starRating?: number;
  policies?: string;
  address?: string;
  description?: string;
}
