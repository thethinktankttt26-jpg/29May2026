"use client";

interface BlueprintEvidencePanelProps {
  evidence: any;
}

export default function BlueprintEvidencePanel({
  evidence,
}: BlueprintEvidencePanelProps) {
  if (!evidence) {
    return (
      <div
        style={{
          padding: 20,
          border: "1px solid #ddd",
          borderRadius: 8,
          background: "#fff",
        }}
      >
        No evidence available.
      </div>
    );
  }

  const representatives =
    evidence.representatives ?? [];

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 20,
      }}
    >
      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: 20,
          background: "#fff",
        }}
      >
        <h2>Representative Products</h2>

        {representatives.length === 0 ? (
          <p>No representative products.</p>
        ) : (
          <ul>
            {representatives.map(
              (
                item: any,
                index: number
              ) => (
                <li key={index}>
                  {item.name ??
                    item.title ??
                    JSON.stringify(item)}
                </li>
              )
            )}
          </ul>
        )}
      </div>

      <div
        style={{
          border: "1px solid #ddd",
          borderRadius: 8,
          padding: 20,
          background: "#fff",
        }}
      >
        <h2>Reduced HTML</h2>

        <pre
          style={{
            whiteSpace: "pre-wrap",
            overflowX: "auto",
            maxHeight: 500,
          }}
        >
          {evidence.reducedHtml ??
            "No reduced HTML available."}
        </pre>
      </div>
    </div>
  );
}