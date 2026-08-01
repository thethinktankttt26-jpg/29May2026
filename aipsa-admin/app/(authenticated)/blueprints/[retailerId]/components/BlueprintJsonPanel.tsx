interface BlueprintJsonPanelProps {
  blueprint: unknown;
}

export default function BlueprintJsonPanel({
  blueprint,
}: BlueprintJsonPanelProps) {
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
      <h2>Blueprint JSON</h2>

      <pre
        style={{
          marginTop: 20,
          overflowX: "auto",
          whiteSpace: "pre-wrap",
          wordBreak: "break-word",
          fontSize: 13,
          lineHeight: 1.5,
          background: "#f8f8f8",
          padding: 16,
          borderRadius: 6,
        }}
      >
        {JSON.stringify(blueprint, null, 2)}
      </pre>
    </div>
  );
}