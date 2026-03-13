export type GameMode = "PVP" | "CPU";

export type MatchResult = "WIN" | "LOSE" | "DRAW";

export type User = {
  id: string;
  username: string;
  displayName: string;
};

export type RecordItem = {
  id: string;
  mode: GameMode;
  opponent: string;
  result: MatchResult;
  playedAt: string;
};

export type GameSummary = {
  id: string;
  mode: GameMode;
  players: string[];
  currentTurn: "RED" | "BLACK";
  status: "WAITING" | "IN_PROGRESS" | "FINISHED";
};
