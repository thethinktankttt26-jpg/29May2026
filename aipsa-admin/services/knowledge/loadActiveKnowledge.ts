import {
  RetailerCategoryKnowledge,
} from "./retailerKnowledgeTypes";

import {
  SupabaseRetailerKnowledgeRepository,
} from "./supabaseRetailerKnowledgeRepository";

export async function loadActiveKnowledge(
  retailerId: string,
): Promise<RetailerCategoryKnowledge[]> {

  const repository =
    new SupabaseRetailerKnowledgeRepository();

  const knowledge =
    await repository.getByRetailer(
      retailerId
    );

  return knowledge.filter(

    item =>

      item.status === "ACTIVE"

  );

}