import { NextResponse } from "next/server";

import { supabase } from "@/services/extraction/repository/supabaseClient";

export async function POST(request: Request) {
  try {
    const authorization =
      request.headers.get("authorization");

    if (
      !authorization ||
      !authorization.startsWith("Bearer ")
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const accessToken =
      authorization.substring(7);

    const {
      data: authData,
      error: authError,
    } =
      await supabase.auth.getUser(
        accessToken,
      );

    if (
      authError ||
      !authData?.user
    ) {
      return NextResponse.json(
        {
          error: "Unauthorized",
        },
        {
          status: 401,
        },
      );
    }

    const body =
      await request.json();

    const {
      expoPushToken,
      platform,
    } = body;

    if (
      typeof expoPushToken !== "string" ||
      expoPushToken.trim().length === 0 ||
      (platform !== "ios" && platform !== "android")
    ) {
      return NextResponse.json(
        {
          error: "Invalid push registration data",
        },
        {
          status: 400,
        },
      );
    }

    const { error } =
      await supabase
        .from("push_device_tokens")
        .upsert(
          {
            user_id: authData.user.id,
            expo_push_token: expoPushToken.trim(),
            platform,
            updated_at: new Date().toISOString(),
          },
          {
            onConflict: "expo_push_token",
          },
        );

    if (error) {
      throw error;
    }

    return NextResponse.json({
      status: "registered",
    });
  } catch (error) {
    console.error(
      "Push device registration failed:",
      error,
    );

    return NextResponse.json(
      {
        error: "Push device registration failed",
      },
      {
        status: 500,
      },
    );
  }
}
