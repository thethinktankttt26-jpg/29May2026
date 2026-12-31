"use client";

import { useEffect, useState } from "react";
import PageHeader from "../../../../components/common/PageHeader";
import BlueprintReviewTabs from "./components/BlueprintReviewTabs";
import BlueprintEvidencePanel from "./components/BlueprintEvidencePanel";
import BlueprintJsonPanel from "./components/BlueprintJsonPanel";
import BlueprintHtmlPanel from "./components/BlueprintHtmlPanel";
import BlueprintHistoryPanel
from "./components/BlueprintHistoryPanel";
import {
  useParams,
  useSearchParams,
} from "next/navigation";

import { loadRetailers } from "../../../../services/retailers/retailerService";

export default function BlueprintDetailsPage() {
  const params = useParams();
  const retailerId = params.retailerId as string;
  const searchParams = useSearchParams();
  const category = searchParams.get("category");

  const [blueprint, setBlueprint] = useState<any>(null);
  const [runtimePackagePublished, setRuntimePackagePublished] =
  useState(false);
  const [retailerName, setRetailerName] = useState("");
  const [activeTab, setActiveTab] =
  useState("Overview");

const [actionLoading, setActionLoading] = useState<
  "approve" | "reject" | "regenerate" | "publish" | null
>(null);

const [history, setHistory] =
  useState<any[]>([]);

const [validation, setValidation] =
useState<any>(null);
  
async function handleApprove() {
  if (actionLoading) return;

  try {
    setActionLoading("approve");

   const response = await fetch(
  `/api/blueprints/${retailerId}/approve`,
  {
    method: "POST",

    headers: {
      "Content-Type": "application/json",
    },

    body: JSON.stringify({
      blueprintId: blueprint.id,
    }),
  }
);

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Failed to approve blueprint"
      );
    }

    setBlueprint(result.blueprint);


  } catch (error) {
    console.error("APPROVE ERROR:", error);
  } finally {
    setActionLoading(null);
  }
}

async function handlePublish() {
  if (actionLoading) return;

  try {
    setActionLoading("publish");

    const response = await fetch(
      `/api/blueprints/${retailerId}/publish`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          category,
        }),
      }
    );

    const result = await response.json();

    if (!response.ok) {
  throw new Error(
    result.error || "Failed to publish runtime package"
  );
}

setRuntimePackagePublished(true);

console.log(
      "RUNTIME PACKAGE PUBLISHED:",
      result.runtimePackage
    );

  } catch (error) {
    console.error(
      "PUBLISH RUNTIME PACKAGE ERROR:",
      error
    );
  } finally {
    setActionLoading(null);
  }
}

async function handleReject() {
  if (actionLoading) return;

  try {
    setActionLoading("reject");

    const response = await fetch(
      `/api/blueprints/${retailerId}/reject`,
      {
        method: "POST",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Failed to reject blueprint"
      );
    }

    setBlueprint(result.blueprint);
  } catch (error) {
    console.error("REJECT ERROR:", error);
  } finally {
    setActionLoading(null);
  }
}

async function handleRegenerate() {
  if (actionLoading) return;

  try {
    setActionLoading("regenerate");

    const response = await fetch(
      `/api/blueprints/${retailerId}/regenerate`,
      {
        method: "POST",
      }
    );

    const result = await response.json();

    if (!response.ok) {
      throw new Error(
        result.error || "Failed to regenerate blueprint"
      );
    }

    setBlueprint(result.blueprint);
  } catch (error) {
    console.error("REGENERATE ERROR:", error);
  } finally {
    setActionLoading(null);
  }
}

useEffect(() => {

  async function load() {

      const retailers =
    await loadRetailers();

  const retailer =
    retailers.find(
      item => item.id === retailerId
    );

  setRetailerName(
    retailer?.retailer_name ?? ""
  );

    const response =
      await fetch(
        `/api/blueprints/${retailerId}/review?category=${encodeURIComponent(category ?? "")}`
      );

    const result =
      await response.json();

    if (!response.ok) {
      throw new Error(
        result.error ??
        "Failed to load blueprint."
      );
    }

  setBlueprint(
  result.blueprint
);

if (category) {

  const runtimePackageResponse =
    await fetch(
      `/api/blueprints/${retailerId}/publish?category=${encodeURIComponent(category)}`
    );

  if (runtimePackageResponse.ok) {

    const runtimePackageResult =
      await runtimePackageResponse.json();

    setRuntimePackagePublished(
      runtimePackageResult.published === true
    );

  }

}

if (category && result.blueprint.status === "UNDER_REVIEW") {

  const validationResponse =
    await fetch(
      `/api/blueprints/${retailerId}/validate?category=${encodeURIComponent(category)}`,
      {
        method: "POST",
      }
    );

  if (validationResponse.ok) {

    const validationResult =
      await validationResponse.json();

    setValidation(
      validationResult.validation
    );

  }

}

const historyResponse =
      await fetch(
        `/api/blueprints/${retailerId}/history?category=${encodeURIComponent(category ?? "")}`
      );

    if (historyResponse.ok) {

      const historyResult =
        await historyResponse.json();

      setHistory(
        historyResult.history
      );

    }

  }

  load();

}, [retailerId, category]);

  if (!blueprint) {
    return <div>Loading...</div>;
  }

  const config = blueprint.blueprint;

const fields =
  config?.fields ?? {};

  return (
    <>
      <PageHeader
        title="Blueprint Review"
        description="Review and approve the generated retailer blueprint."
      />

      <BlueprintReviewTabs
  activeTab={activeTab}
  onChange={setActiveTab}
/>

{activeTab === "Overview" && (
  <>
    <div
      style={{
        background: "#ffffff",
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 20,
      }}
    >
      <h2 style={{ marginTop: 0 }}>
        Blueprint Overview
      </h2>

      <p>
        <strong>Retailer:</strong>{" "}
        {retailerName || retailerId}
      </p>

      <p>
        <strong>Category:</strong>{" "}
        {category || "-"}
      </p>

      <p>
        <strong>Version:</strong>{" "}
        {blueprint.version}
      </p>

      <p>
        <strong>Status:</strong>{" "}
        {blueprint.status}
      </p>

      <p>
        <strong>Confidence:</strong>{" "}
        {blueprint.confidence >= 0.9
          ? "HIGH"
          : blueprint.confidence}
      </p>

      <p>
        <strong>Representatives:</strong>{" "}
        {blueprint.evidence?.representatives?.products?.length ?? 0}
      </p>

      <p>
        <strong>Validation:</strong>{" "}
        {validation?.valid === true
          ? "PASS"
          : validation
          ? "FAIL"
          : "Not available"}
      </p>
    </div>

    {/* Summary Cards */}

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(5, 1fr)",
        gap: 16,
        marginTop: 20,
      }}
    >
      <SummaryCard
        title="Scope"
        count={1}
      />

      <SummaryCard
        title="Fields"
        count={Object.keys(fields).length}
      />

      <SummaryCard
        title="Required"
        count={
          Object.values(fields).filter(
            (field: any) => field.required
          ).length
        }
      />

      <SummaryCard
        title="Version"
        count={blueprint.version}
      />

      <SummaryCard
        title="Status"
        count={1}
      />
    </div>

    <div style={{ marginTop: 20 }}>
      <Section
        title="Extraction Fields"
        items={Object.keys(fields)}
      />
    </div>

    {/* Approval actions */}

    <div
      style={{
        display: "flex",
        gap: 15,
        marginTop: 20,
      }}
    >
      <button
        onClick={handleApprove}
        disabled={
  actionLoading !== null ||
  blueprint.status !== "UNDER_REVIEW"
}
        style={{
          cursor:
  actionLoading !== null ||
  blueprint.status !== "UNDER_REVIEW"
    ? "not-allowed"
    : "pointer",
          padding: "10px 18px",
          borderRadius: 6,
          border: "none",
          background: "#16803c",
          color: "#fff",
          fontWeight: 600,
          opacity:
            actionLoading !== null ||
            blueprint.status === "ACTIVE"
              ? 0.6
              : 1,
        }}
      >
        {actionLoading === "approve"
  ? "Approving..."
  : blueprint.status === "ACTIVE"
  ? "Active"
  : blueprint.status === "REJECTED"
  ? "Rejected"
  : blueprint.status === "ARCHIVED"
  ? "Archived"
  : "Approve Blueprint"}
      </button>

      <button
        onClick={handleReject}
        disabled={
          actionLoading !== null ||
          blueprint.status === "REJECTED"
        }
        style={{
          cursor:
            actionLoading !== null ||
            blueprint.status === "REJECTED"
              ? "not-allowed"
              : "pointer",
          padding: "10px 18px",
          borderRadius: 6,
          border: "none",
          background: "#c62828",
          color: "#fff",
          fontWeight: 600,
          opacity:
  actionLoading !== null ||
  blueprint.status !== "UNDER_REVIEW"
    ? 0.6
    : 1,
        }}
      >
        {actionLoading === "reject"
          ? "Rejecting..."
          : blueprint.status === "REJECTED"
          ? "Rejected"
          : "Reject Blueprint"}
      </button>

      <button
        onClick={handleRegenerate}
        disabled={actionLoading !== null}
        style={{
          cursor:
            actionLoading
              ? "not-allowed"
              : "pointer",
          padding: "10px 18px",
          borderRadius: 6,
          border: "1px solid #999",
          background: "#e78608",
          fontWeight: 600,
          opacity:
            actionLoading
              ? 0.6
              : 1,
        }}
      >
        {actionLoading === "regenerate"
          ? "Regenerating..."
          : "Regenerate Blueprint"}
      </button>

<button
  onClick={handlePublish}
  disabled={
  actionLoading !== null ||
  blueprint.status !== "ACTIVE" ||
  !category ||
  runtimePackagePublished
}
  style={{
    cursor:
      actionLoading !== null ||
      blueprint.status !== "ACTIVE" ||
      !category ||
  runtimePackagePublished
        ? "not-allowed"
        : "pointer",
    padding: "10px 18px",
    borderRadius: 6,
    border: "none",
    background: "#2563eb",
    color: "#fff",
    fontWeight: 600,
    opacity:
      actionLoading !== null ||
      blueprint.status !== "ACTIVE" ||
      !category ||
  runtimePackagePublished
        ? 0.6
        : 1,
  }}
>
  {actionLoading === "publish"
    ? "Publishing..."
  : runtimePackagePublished
  ? "Published"
    : "Publish Runtime Package"}
</button>

    </div>
  </>
)}

 {activeTab === "Evidence" && (
  <div
    style={{
      marginTop: 30,
    }}
  >
    <BlueprintEvidencePanel
      evidence={blueprint.evidence}
    />
  </div>
)}

      {activeTab === "Validation" && (
        <div
          style={{
            marginTop: 30,
            padding: 20,
            border: "1px solid #ddd",
            borderRadius: 8,
            background: "#fff",
          }}
        >
          <h2>Validation</h2>

{validation && (
  <>
    <p>
      <strong>
        Validation:
      </strong>{" "}
      {validation.valid
        ? "PASS"
        : "FAIL"}
    </p>

<p>
  <strong>Errors:</strong>{" "}
  {validation.errors.length}
</p>

<p>
  <strong>Warnings:</strong>{" "}
  {validation.warnings.length}
</p>

{validation.errors.length > 0 && (
  <div>
    <strong>Errors</strong>

    <ul>
      {validation.errors.map(
        (error: string, index: number) => (
          <li key={index}>
            {error}
          </li>
        )
      )}
    </ul>
  </div>
)}

{validation.warnings.length > 0 && (
  <div>
    <strong>Warnings</strong>

    <ul>
      {validation.warnings.map(
        (warning: string, index: number) => (
          <li key={index}>
            {warning}
          </li>
        )
      )}
    </ul>
  </div>
)}

  
  </>
)}

{!validation && (
  <p>
    Validation result unavailable.
  </p>
)}
        </div>
      )}

{activeTab === "JSON" && (
  <BlueprintJsonPanel
    blueprint={blueprint.blueprint}
  />
)}

{activeTab === "HTML" && (
  <BlueprintHtmlPanel
    reducedHtml={blueprint.evidence?.reducedHtml}
  />
)}

      {activeTab === "History" && (
        <div
          style={{
            marginTop: 30,
            padding: 20,
            border: "1px solid #ddd",
            borderRadius: 8,
            background: "#fff",
          }}
        >
          <h2>History</h2>
          {history.length === 0 ? (
  <p>No blueprint history found.</p>
) : (
  <div>
    {history.map(
      (item: any) => (
        <div
          key={item.id}
          style={{
            padding: 12,
            borderBottom:
              "1px solid #eee",
          }}
        >
          <strong>
            Version {item.version}
          </strong>

          <div>
            {item.status}
          </div>

          <div>
            {item.createdAt
              ? new Date(
                  item.createdAt
                ).toLocaleDateString()
              : "-"}
          </div>
        </div>
      )
    )}
  </div>
)}
        </div>
      )}

    </>
  );
}

function SummaryCard({
  title,
  count,
}: {
  title: string;
  count: number;
}) {
  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 20,
        background: "#fff",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontWeight: 600,
          marginBottom: 12,
        }}
      >
        {title}
      </div>

      <div
        style={{
          fontSize: 32,
          fontWeight: "bold",
        }}
      >
        {count}
      </div>
    </div>
  );
}

function Section({
  title,
  items,
  children,
}: any) {
  return (
    <div
      style={{
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 20,
        background: "#fff",
      }}
    >
      <h3>{title}</h3>

      {children}

      {items && (
        <ul>
          {items.map(
            (
              item: any,
              index: number
            ) => (
              <li key={index}>
                {typeof item === "string"
                  ? item
                  : item.name ||
                    item.url ||
                    JSON.stringify(item)}
              </li>
            )
          )}
        </ul>
      )}
    </div>
  );
}