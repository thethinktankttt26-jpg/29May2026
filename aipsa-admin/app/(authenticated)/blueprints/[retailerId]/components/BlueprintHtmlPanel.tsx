"use client";

interface BlueprintHtmlPanelProps {
  reducedHtml?: string;
}

export default function BlueprintHtmlPanel({
  reducedHtml,
}: BlueprintHtmlPanelProps) {
  return (
    <div
      style={{
        marginTop: 30,
        padding: 20,
        border: "1px solid #ddd",
        borderRadius: 8,
        background: "#fff",
      }}
    >
      <h2>Reduced HTML</h2>

      <pre
        style={{
          whiteSpace: "pre-wrap",
          overflowX: "auto",
          maxHeight: 500,
          background: "#f8f8f8",
          padding: 16,
          borderRadius: 6,
          fontSize: 13,
          lineHeight: 1.5,
        }}
      >
        {reducedHtml ?? "No reduced HTML available."}
      </pre>
    </div>
  );
}