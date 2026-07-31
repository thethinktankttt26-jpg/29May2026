export interface DiscoveredProduct {

  url: string;

  category: string;

  title: string;

  imageUrl: string | null;

  inStock: boolean;

  reducedHtml?: string;

}

export interface RepresentativeProduct
  extends DiscoveredProduct {

  score: number;

  reducedHtml?: string;

}

export interface RepresentativeProductSet {

  retailerId: string;

  category: string;

  products:
    RepresentativeProduct[];

}