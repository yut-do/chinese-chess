import { useEffect } from "react";
import { Link } from "react-router-dom";
import { useAppState } from "../../state";

export function DashboardPage() {
  const { currentUser, records, refreshRecords } = useAppState();
  const wins = records.filter((item) => item.result === "WIN").length;

  useEffect(() => {
    void refreshRecords();
  }, []);

  return (
    <>
      <section className="panel">
        <p className="eyebrow">Dashboard</p>
        <h2>{currentUser?.displayName} の対局ハブ</h2>
        <div className="stats-grid">
          <article>
            <span>{records.length}</span>
            <p>総対局数</p>
          </article>
          <article>
            <span>{wins}</span>
            <p>勝利数</p>
          </article>
          <article>
            <span>{records.length - wins}</span>
            <p>非勝利数</p>
          </article>
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Quick Start</p>
        <div className="action-grid">
          <Link className="action-card" to="/play/pvp">
            <strong>人対人</strong>
            <span>同一端末で交互操作するMVP導線</span>
          </Link>
          <Link className="action-card" to="/play/cpu">
            <strong>人対CPU</strong>
            <span>現段階では擬似CPUと結果保存を先に実装</span>
          </Link>
          <Link className="action-card" to="/records">
            <strong>成績一覧</strong>
            <span>過去結果の確認と後続の絞り込み準備</span>
          </Link>
        </div>
      </section>
    </>
  );
}
