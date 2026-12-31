import { NextResponse } from "next/server";

export async function GET(
  request: Request
) {
  try {
    const { searchParams } =
      new URL(request.url);

    const imageUrl =
      searchParams.get("url");

    if (!imageUrl) {
      return new NextResponse(
        "Missing image URL",
        { status: 400 }
      );
    }

    let targetUrl: URL;

    try {
      targetUrl = new URL(imageUrl);
    } catch {
      return new NextResponse(
        "Invalid image URL",
        { status: 400 }
      );
    }

    if (
      targetUrl.protocol !== "http:" &&
      targetUrl.protocol !== "https:"
    ) {
      return new NextResponse(
        "Unsupported image URL",
        { status: 400 }
      );
    }

    const response =
      await fetch(targetUrl.toString(), {
        headers: {
          Accept:
            "image/avif,image/webp,image/apng,image/svg+xml,image/*,*/*;q=0.8",
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 Chrome/140.0.0.0 Mobile Safari/537.36",
        },
        redirect: "follow",
        cache: "no-store",
      });

    if (!response.ok) {
      return new NextResponse(
        "Image fetch failed",
        {
          status: response.status,
        }
      );
    }

    const contentType =
      response.headers.get(
        "content-type"
      ) || "image/jpeg";

    if (
      !contentType.startsWith("image/")
    ) {
      return new NextResponse(
        "Not an image",
        { status: 415 }
      );
    }

    return new NextResponse(
      await response.arrayBuffer(),
      {
        status: 200,
        headers: {
          "Content-Type":
            contentType,
          "Cache-Control":
            "public, max-age=86400",
        },
      }
    );
  } catch (error) {
    console.error(
      "IMAGE PROXY ERROR:",
      error
    );

    return new NextResponse(
      "Image proxy failed",
      { status: 502 }
    );
  }
}