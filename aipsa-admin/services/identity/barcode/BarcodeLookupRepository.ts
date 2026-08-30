import {
  BarcodeLookupResult,
} from "./barcodeLookupResultTypes";

export interface BarcodeLookupRepository {

  findByBarcode(
    barcode: string,
  ): Promise<BarcodeLookupResult | null>;

  save(
    result: BarcodeLookupResult,
  ): Promise<BarcodeLookupResult>;

}
