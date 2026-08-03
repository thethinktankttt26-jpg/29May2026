export async function fetchHtml(
  url: string
) {

  const response =
    await fetch(url, {

      redirect: "follow",

      headers: {

        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/137.0.0.0 Safari/537.36",

        "Accept":
          "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",

        "Accept-Language":
          "en-GB,en;q=0.9",

        "Cache-Control":
          "no-cache",

        "Pragma":
          "no-cache",

      },

    });

  if (!response.ok) {

    console.log(
      "FETCH FAILED:",
      response.status,
      url
    );

    throw new Error(
      `Unable to fetch ${url}`
    );

  }

  return await response.text();

}