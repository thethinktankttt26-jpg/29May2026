export interface Watch {
  id: string;

  userId: string;

  productIdentityId: string;

  selectedSize?: string;

  selectedColour?: string;

  targetPrice?: string;
  active: boolean;

  createdAt: Date;
}