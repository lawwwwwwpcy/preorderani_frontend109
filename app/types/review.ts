export interface Review {
  id: string
  harvestId: string
  farmerId: string
  consumerId: string
  reservationId: string
  rating: number
  title?: string
  body: string
  authorName: string
  createdAt?: string
}
