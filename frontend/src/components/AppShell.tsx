import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useAppState } from "../state";

export function AppShell() {
  const {
    currentUser,
    error,
    logout,
    activeGameMode,
    hasInProgressGame
  } = useAppState();
  const navigate = useNavigate();
  const location = useLocation();

  const confirmModeSwitch = (targetMode: "PVP" | "CPU") => {
    const isPlayRoute = location.pathname.startsWith("/play/");
    if (!isPlayRoute || !activeGameMode || !hasInProgressGame || activeGameMode === targetMode) {
      return true;
    }

    return window.confirm("対局が途中です。モードを切り替えると現在の盤面は失われます。続行しますか？");
  };

  return (
    <div className="app-shell">
      <header className="hero">
        <div>
          <p className="eyebrow">Chinese Chess MVP</p>
          <h1>対局、記録、成績を一つの流れで扱う土台</h1>
          <p className="hero-copy">
            MVPでは対局導線と結果管理を先に固め、駒ルールとAIは次フェーズで深めます。
          </p>
        </div>
        <div className="hero-card">
          <span className="status-dot" />
          <p>{currentUser?.displayName}</p>
          <button
            className="secondary-button"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            ログアウト
          </button>
        </div>
      </header>

      <nav className="top-nav">
        <NavLink to="/dashboard">ダッシュボード</NavLink>
        <NavLink
          onClick={(event) => {
            if (!confirmModeSwitch("PVP")) {
              event.preventDefault();
            }
          }}
          to="/play/pvp"
        >
          人対人
        </NavLink>
        <NavLink
          onClick={(event) => {
            if (!confirmModeSwitch("CPU")) {
              event.preventDefault();
            }
          }}
          to="/play/cpu"
        >
          人対CPU
        </NavLink>
        <NavLink to="/records">成績一覧</NavLink>
      </nav>

      {error ? <div className="error-banner">{error}</div> : null}

      <main className="content-grid">
        <Outlet />
      </main>
    </div>
  );
}
