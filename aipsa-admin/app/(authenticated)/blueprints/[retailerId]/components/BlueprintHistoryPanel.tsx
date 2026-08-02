interface HistoryItem {

  id: string;

  version: number;

  status: string;

  confidence: number;

  createdAt: string;

  activatedAt: string | null;

  archivedAt: string | null;

}

interface Props {

  history: HistoryItem[];

}

export default function BlueprintHistoryPanel({
  history,
}: Props) {

  return (

    <div
      style={{
        background: "#fff",
        border: "1px solid #ddd",
        borderRadius: 8,
        padding: 20,
      }}
    >

      <h3>Blueprint History</h3>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
        }}
      >

        <thead>

          <tr>

            <th align="left">Version</th>
            <th align="left">Status</th>
            <th align="left">Confidence</th>
            <th align="left">Created</th>

          </tr>

        </thead>

        <tbody>

          {history.map(item => (

            <tr
              key={item.id}
              style={{
                borderTop:
                  "1px solid #eee",
                height: 44,
              }}
            >

              <td>v{item.version}</td>

              <td>{item.status}</td>

              <td>{item.confidence}</td>

              <td>
                {new Date(
                  item.createdAt
                ).toLocaleString()}
              </td>

            </tr>

          ))}

        </tbody>

      </table>

    </div>

  );

}