import { useEffect } from "react";
import { useAppState } from "../../state";

export function RecordsPage() {
  const { records, refreshRecords } = useAppState();

  useEffect(() => {
    void refreshRecords();
  }, []);

  return (
    <section className="panel wide-panel">
      <p className="eyebrow">Records</p>
      <h2>成績一覧</h2>
      <table className="records-table">
        <thead>
          <tr>
            <th>日時</th>
            <th>モード</th>
            <th>対戦相手</th>
            <th>結果</th>
          </tr>
        </thead>
        <tbody>
          {records.map((record) => (
            <tr key={record.id}>
              <td>{record.playedAt}</td>
              <td>{record.mode}</td>
              <td>{record.opponent}</td>
              <td>{record.result}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
