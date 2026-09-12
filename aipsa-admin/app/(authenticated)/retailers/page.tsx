"use client";

import { useEffect, useState } from "react";

import PageHeader from "../../../components/common/PageHeader";
import PageToolbar from "../../../components/common/PageToolbar";
import RetailerTable from "../../../components/retailers/RetailerTable";
import AddRetailerModal from "../../../components/retailers/AddRetailerModal";
import RetailerKnowledgeModal
  from "../../../components/retailers/RetailerKnowledgeModal";

import { loadRetailers } from "../../../services/retailers/retailerService";
import { supabase } from "../../../services/supabase/client";

export default function RetailersPage() {
  const [retailers, setRetailers] = useState<any[]>([]);
  const [reliability, setReliability] = useState<any[]>([]);
  const [selectedRetailerId, setSelectedRetailerId] =
  useState<string>("ALL");
  const [open, setOpen] = useState(false);
  const [knowledgeOpen, setKnowledgeOpen] =
  useState(false);
  const [selectedRetailer, setSelectedRetailer] =
  useState<any>(null);

  const [selectedKnowledgeRetailer, setSelectedKnowledgeRetailer] =
  useState<any>(null);

  // Check Supabase session
  useEffect(() => {
    async function testSession() {
      const { data, error } = await supabase.auth.getSession();

      console.log("SESSION:", data);
      console.log("ERROR:", error);
    }

    testSession();
  }, []);

  // Load retailers
  const loadData = async () => {
    const [data, reliabilityResponse] =
      await Promise.all([
        loadRetailers(),
        fetch("/api/retailers/reliability"),
      ]);

    if (!reliabilityResponse.ok) {
      throw new Error(
        "Failed to load retailer monitoring reliability."
      );
    }

    const reliabilityData =
      await reliabilityResponse.json();

    setRetailers(data);
    setReliability(reliabilityData);
  };

  const filteredRetailers =
  selectedRetailerId === "ALL"
    ? retailers
    : retailers.filter(
        retailer =>
          retailer.id === selectedRetailerId
      );

  useEffect(() => {
    loadData();
  }, []);

  return (
    <>
      <PageHeader
        title="Retailers"
        description="Manage all supported UK retailers."
      />

      <PageToolbar
        buttonText="+ Add Retailer"
        onClick={() => setOpen(true)}
      />

<div
  style={{
    display: "flex",
    justifyContent: "flex-end",
    alignItems: "center",
    gap: 10,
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

    {retailers.map((retailer) => (
      <option
        key={retailer.id}
        value={retailer.id}
      >
        {retailer.retailer_name}
      </option>
    ))}
  </select>
</div>

<RetailerTable
  retailers={filteredRetailers.map((retailer) => ({
    ...retailer,
    reliability:
      reliability.find(
        (item) =>
          item.retailerId === retailer.id
      ) ?? {
        retailerId: retailer.id,
        activeGroup: 1,
        consecutiveFailures: 0,
        lastFailureAt: null,
        lastFailureReason: null,
      },
  }))}

  onEdit={(retailer) => {

    setSelectedRetailer(retailer);

    setOpen(true);

  }}

onKnowledge={(retailer) => {

  setSelectedKnowledgeRetailer(
    retailer
  );

  setKnowledgeOpen(true);

}}

  onToggleActive={(retailer) => {

    console.log(
      "Toggle Active:",
      retailer
    );

  }}
/>

      <AddRetailerModal
  open={open}
  onClose={() => {
    setOpen(false);
    setSelectedRetailer(null);
  }}
  onSaved={loadData}
  retailer={selectedRetailer}
/>

<RetailerKnowledgeModal

  open={knowledgeOpen}

  retailer={
    selectedKnowledgeRetailer
  }

  onClose={() => {

    setKnowledgeOpen(false);

    setSelectedKnowledgeRetailer(
      null
    );

  }}

/>
    </>
  );
}