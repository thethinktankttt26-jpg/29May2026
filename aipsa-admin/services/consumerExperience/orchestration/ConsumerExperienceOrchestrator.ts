import {
  ConsumerExperience,
} from "../contracts/ConsumerExperience";

export interface ConsumerExperienceOrchestrator {

  getExperience(

    retailerId: string,

    productId: string,

  ): Promise<ConsumerExperience>;

}