"use client";

import { useEffect, useState } from "react";

import PageHeader from "../../../components/common/PageHeader";
import { loadRetailers } from "../../../services/retailers/retailerService";
import { useRouter } from "next/navigation";

import {
  RetailerCategoryKnowledge,
} from "../../../services/knowledge/retailerKnowledgeTypes";

import {
  SupabaseRuntimePackageRepository,
} from "../../../services/runtimePackage/repository/supabase/supabaseRuntimePackageRepository";


export default function BlueprintPage() {

  const router = useRouter();

  const [rows, setRows] = useState<any[]>([]);

  const [selectedRetailerId, setSelectedRetailerId] =
  useState<string>("ALL");

  useEffect(() => {

    async function load() {

      const retailers = await loadRetailers();

      const result = [];

      const runtimePackageRepository =
  new SupabaseRuntimePackageRepository();

for (const retailer of retailers) {

  try {

        const runtimePackages =
      await runtimePackageRepository.list(
        retailer.id
      );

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
    runtimePackagePublished: false,
  });

  continue;
}

     const review =
  await response.json();

const runtimePackagePublished =
  runtimePackages.some(
    (item) =>
      item.status === "ACTIVE" &&
      item.runtimePackage?.payload?.category === category
  );

result.push({
  retailer,
  category,
  blueprint: review.blueprint,
  runtimePackagePublished,
});

   } catch {
  result.push({
    retailer,
    category,
    blueprint: null,
    runtimePackagePublished: false,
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

  const filteredRows =
  selectedRetailerId === "ALL"
    ? rows
    : rows.filter(
        row =>
          row.retailer.id === selectedRetailerId
      );

  return (

    <>

      <PageHeader
        title="Retailer Blueprints"
        description="Review generated retailer blueprints."
      />

      <div
  style={{
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
    marginTop: 20,
    marginBottom: 20,
  }}
>
  <label>
    Filter Retailer:
  </label>

  <select
    value={selectedRetailerId}
    onChange={(event) =>
      setSelectedRetailerId(event.target.value)
    }
    style={{
      padding: "8px 12px",
      borderRadius: 6,
      border: "1px solid #ccc",
      minWidth: 220,
    }}
  >
    <option value="ALL">
      All Retailers
    </option>

    {Array.from(
      new Map(
        rows.map(row => [
          row.retailer.id,
          row.retailer,
        ])
      ).values()
    ).map((retailer: any) => (
      <option
        key={retailer.id}
        value={retailer.id}
      >
        {retailer.retailer_name}
      </option>
    ))}
  </select>
</div>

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
<th align="left">Runtime Package</th>
<th align="left">Confidence</th>
<th align="left">Fields</th>
<th align="left">Action</th>

          </tr>

        </thead>

        <tbody>

          {filteredRows.map((row) => (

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
  {row.runtimePackagePublished
    ? "Published"
    : "Not Published"}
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