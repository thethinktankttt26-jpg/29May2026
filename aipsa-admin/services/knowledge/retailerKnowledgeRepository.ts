import {
  NewRetailerCategoryKnowledge,
  RetailerCategoryKnowledge,
} from "./retailerKnowledgeTypes";

export interface RetailerKnowledgeRepository {

  create(

    knowledge:
      NewRetailerCategoryKnowledge

  ): Promise<void>;

  getByRetailer(

    retailerId: string

  ): Promise<
    RetailerCategoryKnowledge[]
  >;

  updateSummary(

    id: string,

    aiSummary: string,

    confidence: number

  ): Promise<void>;

  getActiveByRetailer(

  retailerId: string

): Promise<
  RetailerCategoryKnowledge[]
>;

deleteByRetailerAndCategory(
  retailerId: string,
  canonicalCategory: string,
): Promise<void>;

}