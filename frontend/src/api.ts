import type { GameMode, RecordItem, User } from "./types";

const API_BASE_URL = "http://localhost:8081/api";

type AuthResponse = {
  token: string;
  user: User;
};

type ResultResponse = {
  id: string;
  gameId: string;
  mode: GameMode;
  opponent: string;
  result: RecordItem["result"];
  playedAt: string;
};

type GameSessionResponse = {
  id: string;
};

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) {
    throw new Error(`API request failed: ${response.status}`);
  }

  return (await response.json()) as T;
}

export async function login(username: string, password: string) {
  return request<AuthResponse>("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password })
  });
}

export async function register(
  username: string,
  password: string,
  displayName: string
) {
  return request<AuthResponse>("/auth/register", {
    method: "POST",
    body: JSON.stringify({ username, password, displayName })
  });
}

export async function fetchResults() {
  const results = await request<ResultResponse[]>("/results");
  return results.map((item) => ({
    id: item.id,
    mode: item.mode,
    opponent: item.opponent,
    result: item.result,
    playedAt: new Date(item.playedAt).toLocaleString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit"
    })
  }));
}

export async function createGame(mode: GameMode, playerOne: string, playerTwo: string) {
  return request<GameSessionResponse>("/games", {
    method: "POST",
    body: JSON.stringify({ mode, playerOne, playerTwo })
  });
}

export async function finishGame(gameId: string, winner: string, result: RecordItem["result"]) {
  return request(`/games/${gameId}/finish`, {
    method: "POST",
    body: JSON.stringify({ winner, result })
  });
}
