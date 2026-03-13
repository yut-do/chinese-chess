import { Link, useNavigate } from "react-router-dom";
import { AuthForm } from "./AuthForm";
import { useAppState } from "../../state";

export function LoginPage() {
  const { login, isLoading, error } = useAppState();
  const navigate = useNavigate();

  return (
    <div className="auth-layout">
      <section className="panel splash-card">
        <p className="eyebrow">Login</p>
        <h1>中国将棋MVP</h1>
        <p>
          MVPでは認証、対局導線、成績保存を優先します。今はモック状態で画面を先に固めています。
        </p>
        <Link className="inline-link" to="/register">
          新規登録へ
        </Link>
      </section>
      <AuthForm
        title="ログイン"
        submitLabel="ログイン"
        isLoading={isLoading}
        onSubmit={async (values) => {
          await login(values);
          navigate("/dashboard");
        }}
      />
      {error ? <p className="auth-error">{error}</p> : null}
    </div>
  );
}
