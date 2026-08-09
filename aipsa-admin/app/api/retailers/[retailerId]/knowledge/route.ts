import { NextRequest, NextResponse } from "next/server";

import {
  RetailerKnowledgeService,
} from "@/services/knowledge/retailerKnowledgeService";

import {
  SupabaseRetailerKnowledgeRepository,
} from "@/services/knowledge/supabaseRetailerKnowledgeRepository";

const service =
  new RetailerKnowledgeService(

    new SupabaseRetailerKnowledgeRepository()

  );

export async function POST(

  request: NextRequest,

  context: {

    params: Promise<{

      retailerId: string;

    }>;

  }

) {

  try {

    const {

      retailerId,

    } = await context.params;

    const body =
      await request.json();

    await service.createKnowledge({

      retailerId,

      canonicalCategory:
        body.canonicalCategory,

      representativeUrl:
        body.representativeUrl,

    });

    return NextResponse.json({

      success: true,

    });

  } catch (error) {

    console.error("DELETE KNOWLEDGE ERROR:",
  error);

    return NextResponse.json(

      {

        error:
          "Failed to save retailer knowledge.",

      },

      {

        status: 500,

      }

    );

  }

}

export async function DELETE(

  request: NextRequest,

  context: {

    params: Promise<{

      retailerId: string;

    }>;

  }

) {

  try {

    const {

      retailerId,

    } = await context.params;

    const body =
      await request.json();

    await service.deleteKnowledge(

      retailerId,

      body.canonicalCategory,

    );

    return NextResponse.json({

      success: true,

    });

  } catch (error) {

    console.error(error);

    return NextResponse.json(

      {

        error:
          "Failed to delete retailer knowledge.",

      },

      {

        status: 500,

      },

    );

  }

}

export async function GET(

  request: NextRequest,

  context: {

    params: Promise<{

      retailerId: string;

    }>;

  }

) {

  try {

    const {

      retailerId,

    } = await context.params;

    const knowledge =

      await service.getRetailerKnowledge(

        retailerId

      );

    return NextResponse.json(

      knowledge

    );

  } catch (error) {

    console.error(error);

    return NextResponse.json(

      {

        error:
          "Failed to load retailer knowledge.",

      },

      {

        status: 500,

      }

    );

  }

}