import {
  RetailerKnowledgeRepository,
} from "./retailerKnowledgeRepository";

import {
  NewRetailerCategoryKnowledge,
  RetailerCategoryKnowledge,
} from "./retailerKnowledgeTypes";

import {
  supabase,
} from "../extraction/repository/supabaseClient";

export class SupabaseRetailerKnowledgeRepository
  implements RetailerKnowledgeRepository {

  async create(
    knowledge: NewRetailerCategoryKnowledge
  ): Promise<void> {

    const { error } =
      await supabase

        .from(
          "retailer_category_knowledge"
        )

        .insert({

          retailer_id:
            knowledge.retailerId,

          canonical_category:
            knowledge.canonicalCategory,

          representative_url:
            knowledge.representativeUrl,

          status:
            "ACTIVE",

          last_verified_at:
            new Date(),

        });

    if (error) {
      throw error;
    }

  }

  async deleteByRetailerAndCategory(
  retailerId: string,
  canonicalCategory: string,
): Promise<void> {

  const { error } =
    await supabase
      .from("retailer_category_knowledge")
      .delete()
      .eq("retailer_id", retailerId)
      .eq("canonical_category", canonicalCategory);

  if (error) {
    throw error;
  }

}

  async getByRetailer(
    retailerId: string
  ): Promise<
    RetailerCategoryKnowledge[]
  > {

    const { data, error } =
      await supabase

        .from(
          "retailer_category_knowledge"
        )

        .select("*")

        .eq(
          "retailer_id",
          retailerId
        )

        .order(
          "canonical_category",
          {
            ascending: true,
          }
        );

    if (error) {
      throw error;
    }

    return (
      data ?? []
    ).map(
      row => ({

        id:
          row.id,

        retailerId:
          row.retailer_id,

        canonicalCategory:
          row.canonical_category,

        representativeUrl:
          row.representative_url,

        discoveredCategory:
          row.discovered_category,

        status:
          row.status,

        confidence:
          row.confidence === null
            ? null
            : Number(
                row.confidence
              ),

        aiSummary:
          row.ai_summary,

        lastVerifiedAt:
          row.last_verified_at
            ? new Date(
                row.last_verified_at
              )
            : null,

        createdAt:
          new Date(
            row.created_at
          ),

        updatedAt:
          new Date(
            row.updated_at
          ),

      })
    );

  }

  async updateSummary(

    id: string,

    aiSummary: string,

    confidence: number

  ): Promise<void> {

    throw new Error(
      "Not implemented."
    );

  }

async getActiveByRetailer(
  retailerId: string
): Promise<
  RetailerCategoryKnowledge[]
> {

  const knowledge =
    await this.getByRetailer(
      retailerId
    );

  return knowledge.filter(

    item =>

      item.status === "ACTIVE"

  );

}

}