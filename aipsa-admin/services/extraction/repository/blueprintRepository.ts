import {
  BlueprintRecord,
  NewBlueprintRecord,
} from "./blueprintRepositoryTypes";

export interface BlueprintRepository {

  save(
  blueprint: NewBlueprintRecord
): Promise<BlueprintRecord>;

getById(
  blueprintId: string
): Promise<BlueprintRecord | null>;

getLatest(
  retailerId: string,
  category: string
): Promise<BlueprintRecord | null>;

  getActive(
    retailerId: string,
    category: string
  ): Promise<BlueprintRecord | null>;

  hasActiveBlueprint(
    retailerId: string
  ): Promise<boolean>;

  getVersion(
    retailerId: string,
    category: string,
    version: number
  ): Promise<BlueprintRecord | null>;

  getHistory(
    retailerId: string,
    category: string
  ): Promise<BlueprintRecord[]>;

  activate(
    blueprintId: string
  ): Promise<void>;

  archive(
    blueprintId: string
  ): Promise<void>;

  reject(
  blueprintId: string
): Promise<void>;

}