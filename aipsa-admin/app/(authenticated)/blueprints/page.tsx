"use client";

import { useEffect, useState } from "react";

import PageHeader from "../../../components/common/PageHeader";
import { loadRetailers } from "../../../services/retailers/retailerService";
import { useRouter } from "next/navigation";

import {
  RetailerCategoryKnowledge,
} from "../../../services/knowledge/retailerKnowledgeTypes";


export default function BlueprintPage() {

  const router = useRouter();

  const [rows, setRows] = useState<any[]>([]);

  useEffect(() => {

    async function load() {

      const retailers = await loadRetailers();

      const result = [];

for (const retailer of retailers) {

  try {

    const knowledgeResponse =
      await fetch(
        `/api/retailers/${retailer.id}/knowledge`
      );

    if (!knowledgeResponse.ok) {
      continue;
    }

   const knowledge:
  RetailerCategoryKnowledge[] =
  await knowledgeResponse.json();

    const categories =
      Array.from(
        new Set(
          knowledge.map(
            (item: any) =>
              item.canonicalCategory
          )
        )
      );

  for (const category of categories) {
    try {
      const response =
        await fetch(
          `/api/blueprints/${retailer.id}/review?category=${encodeURIComponent(category)}`
        );

      if (!response.ok) {
        result.push({
          retailer,
          category,
          blueprint: null,
        });

        continue;
      }

      const review =
        await response.json();

      result.push({
        retailer,
        category,
        blueprint: review.blueprint,
      });

    } catch {
      result.push({
        retailer,
        category,
        blueprint: null,
      });
    }
  }

} catch {
  // No active category knowledge for this retailer.
}

      }

      setRows(result);

    }

    load();

  }, []);

  return (

    <>

      <PageHeader
        title="Retailer Blueprints"
        description="Review generated retailer blueprints."
      />

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          marginTop: 30,
        }}
      >

        <thead>

          <tr>

            <th align="left">Retailer</th>
            <th align="left">Category</th>
            <th align="left">Status</th>
            <th align="left">Confidence</th>
            <th align="left">Fields</th>
            <th align="left">Action</th>

          </tr>

        </thead>

        <tbody>

          {rows.map((row) => (

            <tr
              key={`${row.retailer.id}-${row.category}`}
              style={{
                height: 55,
                borderBottom: "1px solid #eee",
              }}
            >

              <td>
                {row.retailer.retailer_name}
              </td>

              <td>
  {row.category}
</td>

              <td>
                {row.blueprint
                  ? row.blueprint.status
                  : "Not Generated"}
              </td>

              <td>
                {row.blueprint
                  ? row.blueprint.confidence
                  : "-"}
              </td>

              <td>
                {row.blueprint
                  ? Object.keys(
                      row.blueprint.blueprint?.fields ?? {}
                    ).length
                  : "-"}
              </td>

              <td>

                {row.blueprint && (

                  <button
                    onClick={() =>
                      router.push(
                        `/blueprints/${row.retailer.id}?category=${encodeURIComponent(row.category)}`
                      )
                    }
                  >
                    View
                  </button>

                )}

              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </>

  );

}