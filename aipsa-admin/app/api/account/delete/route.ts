
import { NextResponse } from "next/server";
import { supabase } from "@/services/extraction/repository/supabaseClient";

export async function POST(request: Request) {
  try {
    // 1. Authenticate the request.
    const authorization = request.headers.get("authorization");

    if (!authorization?.startsWith("Bearer ")) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const accessToken = authorization.substring(7);

    const {
      data: authData,
      error: authError,
    } = await supabase.auth.getUser(accessToken);

    if (authError || !authData?.user) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Always use the ID verified by Supabase Auth.
    const userId = authData.user.id;

    // 2. Atomically delete the user's database records.
    const {
      data: deletionCounts,
      error: deletionError,
    } = await supabase.rpc("delete_user_account_data", {
      p_user_id: userId,
    });

    if (deletionError) {
      console.error(
        "ACCOUNT DATA DELETION FAILED:",
        deletionError
      );

      return NextResponse.json(
        { error: "Unable to delete account data. Your account remains active." },
        { status: 500 }
      );
    }

    // 3. Delete the Supabase Auth account only after
    //    successful database cleanup.
    const {
      error: authDeletionError,
    } = await supabase.auth.admin.deleteUser(userId);

    if (authDeletionError) {
      console.error(
        "AUTH ACCOUNT DELETION FAILED:",
        authDeletionError
      );

      return NextResponse.json(
        {
          error: "Account data was deleted, but account closure could not be completed. Please retry.",
          dataDeleted: true,
        },
        { status: 500 }
      );
    }

    // 4. Confirm complete deletion.
    return NextResponse.json({
      success: true,
      message: "Account deleted successfully.",
      deletionCounts,
    });

  } catch (error) {
    console.error("ACCOUNT DELETION ERROR:", error);

    return NextResponse.json(
      { error: "Account deletion failed." },
      { status: 500 }
    );
  }
}
