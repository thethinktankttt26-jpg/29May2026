"use client";

import {
  useEffect,
  useState,
} from "react";

import Modal from "../common/form/Modal";
import Button from "../common/form/Button";

import {

loadRetailerKnowledge,

saveRetailerKnowledge,

deleteRetailerKnowledge,

validateRetailerKnowledge,

} from "../../services/knowledge/retailerKnowledgeApi";

interface Props {

  open: boolean;

  retailer: any;

  onClose: () => void;

}

export default function RetailerKnowledgeModal({

  open,

  retailer,

  onClose,

}: Props) {

const [

  representativeUrls,

  setRepresentativeUrls,

] = useState<
  Record<string, string[]>
>({});

const [

  knowledge,

  setKnowledge,

] = useState<any[]>([]);

const [
  validationStatus,
  setValidationStatus,
] = useState<
  "idle" | "validating" | "success" | "error"
>("idle");

  useEffect(() => {

    async function loadKnowledge() {

      if (!retailer) {

        return;

      }

      const knowledgeData =
  await loadRetailerKnowledge(
    retailer.id
  );

    const values:
  Record<
    string,
    string[]
  > = {};

knowledgeData.forEach(

  item => {

    if (

      !values[
        item.canonicalCategory
      ]

    ) {

      values[
        item.canonicalCategory
      ] = [];

    }

    values[
      item.canonicalCategory
    ].push(

      item.representativeUrl,

    );

  }

);
setKnowledge(
  knowledgeData
);

      setRepresentativeUrls(
        values
      );

    }

    if (open) {

      loadKnowledge();

    }

  }, [

    open,

    retailer,

  ]);

  if (!retailer) {

    return null;

  }


  return (

    <Modal open={open}>

      <h2>

        Retailer Knowledge

      </h2>

      <div
        style={{
          marginBottom: 20,
        }}
      >

        <strong>

          {retailer.retailer_name}

        </strong>

      </div>

      <table
        style={{
          width: "100%",
          borderCollapse:
            "collapse",
        }}
      >

  <thead>

  <tr>

    <th align="left">
      Category
    </th>

    <th align="left">
      Representative URL
    </th>

    <th align="left">
      Status
    </th>

    <th align="left">
      AI Summary
    </th>

    <th align="left">
      Confidence
    </th>

    <th align="left">
      Last Verified
    </th>

  </tr>

</thead>

        <tbody>

       {retailer.categories?.map(

  (
    category: string
  ) => {

    const row =
      knowledge.find(

        item =>

          item.canonicalCategory ===
          category

      );

    return (

      <tr
        key={category}
      >

  <td
    style={{
      padding: 10,
      verticalAlign: "top",
    }}
  >
    {category}
  </td>

  <td
    style={{
      padding: 10,
    }}
  >

   <div>

  {Array.from({ length: 10 }).map((_, index) => (

    <div
      key={index}
      style={{
        marginBottom: "6px",
      }}
    >

      <input

        style={{
          width: "100%",
        }}

        placeholder={`Representative URL ${index + 1}`}

        value={
          representativeUrls[
            category
          ]?.[index] ?? ""
        }

        onChange={(event) =>

          setRepresentativeUrls(

            previous => {

              const urls = [

                ...(previous[category] ?? []),

              ];

              while (urls.length < 10) {

                urls.push("");

              }

              urls[index] =
                event.target.value;

              return {

                ...previous,

                [category]: urls,

              };

            }

          )

        }

      />

    </div>

  ))}

</div>

  </td>

  <td
  style={{
    padding: 10,
  }}
>
  <div>
    {row?.status ?? "-"}
  </div>

  <div style={{ marginTop: 8 }}>
    <Button
      title={
        validationStatus === "validating"
          ? "Validating..."
          : "Validate"
      }
      onClick={async () => {

        setValidationStatus("validating");

        try {

          await validateRetailerKnowledge(
            retailer.id,
            category,
          );

          setValidationStatus("success");

        } catch (error) {

          setValidationStatus("error");

        }

      }}
    />
  </div>
</td>

  <td
    style={{
      padding: 10,
      maxWidth: 250,
    }}
  >
    {row?.aiSummary ?? "-"}
  </td>

  <td
    style={{
      padding: 10,
    }}
  >
    {row?.confidence ?? "-"}
  </td>

  <td
    style={{
      padding: 10,
    }}
  >
    {row?.lastVerifiedAt
  ? new Date(
      row.lastVerifiedAt
    ).toLocaleDateString()
  : "-"
}
  </td>

</tr>

    );

  })

    }

        </tbody>

      </table>

<div
  style={{
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 30,
  }}
>

  <Button
    title="Close"
    variant="secondary"
    onClick={onClose}
  />

  <div
    style={{
      display: "flex",
      gap: 12,
    }}
  >

<Button
  title="Save Knowledge"
  onClick={async () => {

    for (

      const category

      of retailer.categories

    ) {

        await deleteRetailerKnowledge(

  retailer.id,

  category,

);

      const urls =
        representativeUrls[
          category
        ] ?? [];

      for (const url of urls) {

        if (!url.trim()) {

          continue;

        }

        await saveRetailerKnowledge(

          retailer.id,

          category,

          url,

        );

      }

    }

    alert(
      "Knowledge saved successfully."
    );

  }}
/>

  </div>

</div>

    </Modal>

  );


}