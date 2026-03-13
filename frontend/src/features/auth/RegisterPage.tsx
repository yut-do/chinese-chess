import { Link, useNavigate } from "react-router-dom";
import { AuthForm } from "./AuthForm";
import { useAppState } from "../../state";

export function RegisterPage() {
  const { register, isLoading, error } = useAppState();
  const navigate = useNavigate();

  return (
    <div className="auth-layout">
      <section className="panel splash-card">
        <p className="eyebrow">Register</p>
        <h1>対局用アカウント作成</h1>
        <p>ユーザー登録後すぐに人対人、人対CPU、成績閲覧へ入れる構成です。</p>
        <Link className="inline-link" to="/login">
          ログインへ戻る
        </Link>
      </section>
      <AuthForm
        title="新規登録"
        submitLabel="登録"
        includeDisplayName
        isLoading={isLoading}
        onSubmit={async (values) => {
          await register(values);
          navigate("/dashboard");
        }}
      />
      {error ? <p className="auth-error">{error}</p> : null}
    </div>
  );
}
