import {
  supabase,
} from "../../extraction/repository/supabaseClient";

import {
  BarcodeLookupRepository,
} from "./BarcodeLookupRepository";

import {
  BarcodeLookupResult,
} from "./barcodeLookupResultTypes";


export class SupabaseBarcodeLookupRepository
  implements BarcodeLookupRepository {

  async findByBarcode(
    barcode: string,
  ): Promise<BarcodeLookupResult | null> {

    const { data, error } =
      await supabase
        .from("barcode_lookup_results")
        .select("*")
        .eq("barcode", barcode)
        .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      barcode:
        data.barcode,

      status:
        data.status,

      retailerId:
        data.retailer_id ?? null,

      retailerName:
        data.retailer_name ?? null,

      category:
        data.category ?? null,

      product:
        data.product ?? null,

      productUrl:
        data.product_url ?? null,

      createdAt:
        new Date(data.created_at),

      updatedAt:
        new Date(data.updated_at),
    };

  }


  async save(
    result: BarcodeLookupResult,
  ): Promise<BarcodeLookupResult> {

    const { error } =
      await supabase
        .from("barcode_lookup_results")
        .upsert(
          {
            barcode:
              result.barcode,

            status:
              result.status,

            retailer_id:
              result.retailerId,

            retailer_name:
              result.retailerName,

            category:
              result.category,

            product:
              result.product,

            product_url:
              result.productUrl,

            created_at:
              result.createdAt.toISOString(),

            updated_at:
              result.updatedAt.toISOString(),
          },
          {
            onConflict:
              "barcode",
          },
        );

    if (error) {
      throw error;
    }

    return result;

  }

}
