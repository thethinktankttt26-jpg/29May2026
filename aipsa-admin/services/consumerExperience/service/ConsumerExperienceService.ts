import {
  ConsumerExperience,
} from "../contracts/ConsumerExperience";

export interface ConsumerExperienceService {

  getExperience(

    retailerId: string,

    productId: string,

  ): Promise<ConsumerExperience>;

}