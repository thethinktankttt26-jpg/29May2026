"use client";

import BlueprintHtmlPanel from "./BlueprintHtmlPanel";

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
    evidence.representatives?.products ?? [];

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
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 16,
            }}
          >
            {representatives.map(
              (
                item: any,
                index: number
              ) => (
                <div
                  key={index}
                  style={{
                    border: "1px solid #ddd",
                    borderRadius: 6,
                    padding: 16,
                  }}
                >
                  <div>
                    <strong>Title:</strong>{" "}
                    {item.title}
                  </div>

                  <div>
                    <strong>Category:</strong>{" "}
                    {item.category}
                  </div>

                  <div>
                    <strong>Selection Score:</strong>{" "}
                    {item.score}
                  </div>

                  <div>
                    <strong>Availability:</strong>{" "}
                    {item.inStock
                      ? "In Stock"
                      : "Out of Stock"}
                  </div>

                  <div
                    style={{
                      marginTop: 8,
                    }}
                  >
                    <strong>Product URL:</strong>
                    <br />

                    <a
                      href={item.url}
                      target="_blank"
                      rel="noreferrer"
                    >
                      {item.url}
                    </a>
                  </div>
                </div>
              )
            )}
          </div>
        )}
      </div>

      <BlueprintHtmlPanel
        reducedHtml={evidence.reducedHtml}
      />
    </div>
  );
}