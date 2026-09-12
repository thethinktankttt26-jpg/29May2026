export interface ProductIdentity {
  id: string;

  retailerId: string;

  fingerprint: string;

  productName: string;

  brand?: string;

  colour?: string;

  gender?: string;

  category?: string;

  createdAt: Date;

  updatedAt: Date;
  
  productUrl?: string;
}