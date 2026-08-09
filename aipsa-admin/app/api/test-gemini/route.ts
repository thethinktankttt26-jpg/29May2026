import { NextResponse } from "next/server";

import {
  testGeminiConnection,
} from "../../../services/extraction/ai/testGeminiConnection";

export async function GET() {

  try {

    await testGeminiConnection();

    return NextResponse.json({

      success: true,

    });

  } 
  
  catch (error) {

  console.error(error);

  return NextResponse.json(

    {

      success: false,

      error:
        error instanceof Error
          ? error.message
          : String(error),

    },

    {

      status: 500,

    }

  );

}

}