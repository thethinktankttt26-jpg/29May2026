import {
  RetailerKnowledgeRepository,
} from "./retailerKnowledgeRepository";

import {
  NewRetailerCategoryKnowledge,
  RetailerCategoryKnowledge,
} from "./retailerKnowledgeTypes";

export class RetailerKnowledgeService {

  constructor(

    private readonly repository:
      RetailerKnowledgeRepository,

  ) {}

  async createKnowledge(

    knowledge:
      NewRetailerCategoryKnowledge

  ): Promise<void> {

    await this.repository.create(
      knowledge
    );

  }

  async deleteKnowledge(

  retailerId: string,

  canonicalCategory: string,

): Promise<void> {

  await this.repository.deleteByRetailerAndCategory(

    retailerId,

    canonicalCategory,

  );

}

  async getRetailerKnowledge(

    retailerId: string

  ): Promise<
    RetailerCategoryKnowledge[]
  > {

    return this.repository.getByRetailer(
      retailerId
    );

  }

}