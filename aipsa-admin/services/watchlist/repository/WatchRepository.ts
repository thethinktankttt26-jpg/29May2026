import { Watch } from "../domain/Watch";

export interface WatchRepository {
  find(
    userId: string,
    productIdentityId: string
  ): Promise<Watch | null>;

  create(
    watch: Watch
  ): Promise<Watch>;
}