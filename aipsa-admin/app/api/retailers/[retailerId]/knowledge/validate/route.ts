import {
  NextRequest,
  NextResponse,
} from "next/server";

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

  const body = await request.json();

const category =
  body.category;

  const {

  KnowledgeOnboardingService,

} = await import(

  "@/services/knowledge/KnowledgeOnboardingService"

);

  const service =

    new KnowledgeOnboardingService();

  await service.validate(
  retailerId,
  category,
);

  return NextResponse.json({

    success: true,

  });

} catch (error) {

  console.error(error);

  return NextResponse.json(

    {

      error:
        "Knowledge validation failed.",

    },

    {

      status: 500,

    }

  );

}

}