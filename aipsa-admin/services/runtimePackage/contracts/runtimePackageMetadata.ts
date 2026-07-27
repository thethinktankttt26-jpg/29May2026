export interface RuntimePackageMetadata {
  retailerId: string;
  retailerName: string;

  blueprintId: string;
  blueprintVersion: string;

  compiledAt: Date;
  publishedAt?: Date;
}