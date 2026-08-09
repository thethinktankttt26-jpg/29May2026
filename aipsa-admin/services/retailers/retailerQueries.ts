import { supabase } from "../supabase/client";

import {
  Retailer,
} from "./retailerTypes";

export async function getRetailers(): Promise<Retailer[]> {

 const { data, error } = await supabase

  .from("retailers")

  .select(`
    *,
    retailer_categories (
      category
    )
  `)

  .order("retailer_name");

  if (error) {

    throw error;

  }

  const retailers: Retailer[] = (data ?? []).map((retailer) => ({

  ...retailer,

  categories:

    retailer.retailer_categories.map(

      (row: { category: string }) => row.category,

    ),

}));

return retailers;


}