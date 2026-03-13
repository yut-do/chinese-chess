import { useState, type FormEvent } from "react";

type AuthFormProps = {
  title: string;
  submitLabel: string;
  includeDisplayName?: boolean;
  isLoading?: boolean;
  onSubmit: (values: {
    username: string;
    password: string;
    displayName?: string;
  }) => Promise<void>;
};

export function AuthForm({
  title,
  submitLabel,
  includeDisplayName,
  isLoading,
  onSubmit
}: AuthFormProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [displayName, setDisplayName] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    await onSubmit({ username, password, displayName });
  };

  return (
    <form className="panel auth-form" onSubmit={handleSubmit}>
      <p className="eyebrow">{title}</p>
      <h2>対局開始前にアカウントを用意</h2>
      {includeDisplayName && (
        <label>
          表示名
          <input
            value={displayName}
            onChange={(event) => setDisplayName(event.target.value)}
            placeholder="棋士名"
            required
          />
        </label>
      )}
      <label>
        ユーザー名
        <input
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          placeholder="demo"
          required
        />
      </label>
      <label>
        パスワード
        <input
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          placeholder="********"
          required
        />
      </label>
      <button className="primary-button" type="submit">
        {isLoading ? "処理中..." : submitLabel}
      </button>
    </form>
  );
}
