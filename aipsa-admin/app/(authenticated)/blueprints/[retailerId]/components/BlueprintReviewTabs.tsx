"use client";

interface BlueprintReviewTabsProps {
  activeTab: string;
  onChange: (tab: string) => void;
}

const tabs = [
  "Overview",
  "Evidence",
  "Validation",
  "JSON",
  "HTML",
  "History",
];

export default function BlueprintReviewTabs({
  activeTab,
  onChange,
}: BlueprintReviewTabsProps) {
  return (
    <div
      style={{
        display: "flex",
        gap: 12,
        marginBottom: 24,
        borderBottom: "1px solid #ddd",
        paddingBottom: 12,
      }}
    >
      {tabs.map((tab) => (
        <button
          key={tab}
          onClick={() => onChange(tab)}
          style={{
            padding: "8px 16px",
            borderRadius: 6,
            border:
              activeTab === tab
                ? "2px solid #2563eb"
                : "1px solid #ccc",
            background:
              activeTab === tab ? "#eff6ff" : "#fff",
            cursor: "pointer",
            fontWeight:
              activeTab === tab ? 600 : 400,
          }}
        >
          {tab}
        </button>
      ))}
    </div>
  );
}