export type PaymentMethodKind = "gcash" | "cash"

export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED"

export interface Payment {
  id: string
  reservationId: string
  consumerId: string
  method: PaymentMethodKind
  status: PaymentStatus
  reference?: string
  total: number
  invoiceNumber?: string
  invoiceAmount?: number
  paidAt: string
}
