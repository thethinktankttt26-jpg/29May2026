import { Watch } from "../domain/Watch";
import { WatchRepository } from "./WatchRepository";

import {
  supabase,
} from "../../extraction/repository/supabaseClient";

export class SupabaseWatchRepository
  implements WatchRepository
{
  async find(
    userId: string,
    productIdentityId: string
  ): Promise<Watch | null> {

    const { data, error } = await supabase
      .from("watches")
      .select("*")
      .eq("user_id", userId)
      .eq("product_identity_id", productIdentityId)
      .maybeSingle();

    if (error) {
      throw error;
    }

    if (!data) {
      return null;
    }

    return {
      id: data.id,
      userId: data.user_id,
      productIdentityId: data.product_identity_id,
      selectedSize: data.selected_size ?? undefined,
      selectedColour: data.selected_colour ?? undefined,
      targetPrice: data.target_price ?? undefined,
      active: true,
      createdAt: new Date(data.created_at),
    };

  }

  async create(
    watch: Watch
  ): Promise<Watch> {

    const { error } = await supabase
      .from("watches")
      .insert({
        id: watch.id,
        user_id: watch.userId,
        product_identity_id: watch.productIdentityId,
        selected_size: watch.selectedSize,
        selected_colour: watch.selectedColour,
        target_price: watch.targetPrice,
        created_at: watch.createdAt,
      });

    if (error) {
      throw error;
    }

    return watch;

  }

}