export interface RoomTypeResult {
  id: string
  hotelId: string
  name: string
  capacity: number
  basePrice: number | string  // TypeORM decimal comes back as string from pg driver
  amenities: string[] | null
  images: string[] | null
  isActive: boolean
  createdAt: string
}

export interface HotelDetail {
  id: string
  name: string
  city: string
  lat: number | null
  lng: number | null
  starRating: number
  policies: string | null
  address: string | null
  description: string | null
  isActive: boolean
  partnerId: string
  createdAt: string
  availableRoomTypes: RoomTypeResult[]
}
