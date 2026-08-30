    import {
    SupabaseBlueprintRepository,
    } from "../repository/supabaseBlueprintRepository";

    export async function loadBlueprintHistory(
    retailerId: string,
    category: string
    ) {

    const repository =
        new SupabaseBlueprintRepository();

    return repository.getHistory(
        retailerId,
        category
    );

    }