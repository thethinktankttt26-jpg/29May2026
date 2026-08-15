import {
  RetailerCategoryKnowledge,
} from "./retailerKnowledgeTypes";

export async function loadRetailerKnowledge(

  retailerId: string

): Promise<RetailerCategoryKnowledge[]> {

  const response =
    await fetch(

      `/api/retailers/${retailerId}/knowledge`

    );

  if (!response.ok) {

    throw new Error(
      "Failed to load retailer knowledge."
    );

  }

  return response.json();

}

export async function saveRetailerKnowledge(

  retailerId: string,

  canonicalCategory: string,

  representativeUrl: string,

): Promise<void> {

  const response =
    await fetch(

      `/api/retailers/${retailerId}/knowledge`,

      {

        method: "POST",

        headers: {

          "Content-Type":
            "application/json",

        },

        body: JSON.stringify({

          canonicalCategory,

          representativeUrl,

        }),

      }

    );

  if (!response.ok) {

    throw new Error(
      "Failed to save retailer knowledge."
    );

  }

}

export async function deleteRetailerKnowledge(

  retailerId: string,

  canonicalCategory: string,

): Promise<void> {

  const response =
    await fetch(

      `/api/retailers/${retailerId}/knowledge`,

      {

        method: "DELETE",

        headers: {

          "Content-Type":
            "application/json",

        },

        body: JSON.stringify({

          canonicalCategory,

        }),

      }

    );

  if (!response.ok) {

    throw new Error(
      "Failed to delete retailer knowledge."
    );

  }

}

 export async function validateRetailerKnowledge(

  retailerId: string,

  canonicalCategory: string,

): Promise<void> {

  const response =
    await fetch(

      `/api/retailers/${retailerId}/knowledge/validate`,

      {

        method: "POST",

        headers: {

          "Content-Type":
            "application/json",

        },

        body: JSON.stringify({

          category:
            canonicalCategory,

        }),

      }

    );

  if (!response.ok) {

    throw new Error(

      "Knowledge validation failed."

    );

  }

}
