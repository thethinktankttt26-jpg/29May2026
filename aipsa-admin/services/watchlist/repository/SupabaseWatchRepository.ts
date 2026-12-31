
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

    if (error) throw error;
    if (!data) return null;

    return {
      id: data.id,
      userId: data.user_id,
      productIdentityId: data.product_identity_id,
      selectedSize: data.selected_size ?? undefined,
      selectedColour: data.selected_colour ?? undefined,
      targetPrice: data.target_price ?? undefined,
      active: data.active,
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
        active: true,
        created_at: watch.createdAt,
      });

    if (error) throw error;

    return watch;
  }

  async deactivate(
    userId: string,
    watchId: string
  ): Promise<void> {
    const { error } = await supabase
      .from("watches")
      .update({ active: false })
      .eq("id", watchId)
      .eq("user_id", userId);

    if (error) throw error;
  }

  async reactivate(
    userId: string,
    productIdentityId: string,
    selectedSize?: string,
    selectedColour?: string,
    targetPrice?: string
  ): Promise<Watch> {
    const { data, error } = await supabase
      .from("watches")
      .update({
        active: true,
        selected_size: selectedSize,
        selected_colour: selectedColour,
        target_price: targetPrice,
      })
      .eq("user_id", userId)
      .eq("product_identity_id", productIdentityId)
      .select("*")
      .single();

    if (error) throw error;

    return {
      id: data.id,
      userId: data.user_id,
      productIdentityId: data.product_identity_id,
      selectedSize: data.selected_size ?? undefined,
      selectedColour: data.selected_colour ?? undefined,
      targetPrice: data.target_price ?? undefined,
      active: data.active,
      createdAt: new Date(data.created_at),
    };
  }
}
