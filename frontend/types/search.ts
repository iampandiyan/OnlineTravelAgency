export interface HotelSearchResult {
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
  minPrice: number
  coverImage: string | null
}
