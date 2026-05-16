export enum PaymentStatus {
  SUCCESS = 'SUCCESS',
  FAILURE = 'FAILURE',
}

export class VerifyPaymentDto {
  paymentStatus: PaymentStatus;
}
