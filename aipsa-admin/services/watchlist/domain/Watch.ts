export interface Watch {
  id: string;

  userId: string;

  productIdentityId: string;

  selectedSize?: string;

  selectedColour?: string;

  targetPrice?: string;

  createdAt: Date;
}