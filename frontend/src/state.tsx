import {
  createContext,
  useEffect,
  useContext,
  useState,
  type PropsWithChildren
} from "react";
import * as api from "./api";
import type { GameMode, MatchResult, RecordItem, User } from "./types";

type Credentials = {
  username: string;
  password: string;
  displayName?: string;
};

type AppState = {
  currentUser: User | null;
  records: RecordItem[];
  isLoading: boolean;
  error: string;
  activeGameMode: GameMode | null;
  hasInProgressGame: boolean;
  login: (credentials: Credentials) => Promise<void>;
  register: (credentials: Credentials) => Promise<void>;
  logout: () => void;
  refreshRecords: () => Promise<void>;
  addResult: (mode: GameMode, result: MatchResult, opponent: string) => Promise<void>;
  setGameProgress: (mode: GameMode, inProgress: boolean) => void;
  clearGameProgress: () => void;
};

const AppContext = createContext<AppState | null>(null);

const STORAGE_KEY = "chinese-chess-user";

export function AppProvider({ children }: PropsWithChildren) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [records, setRecords] = useState<RecordItem[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [activeGameMode, setActiveGameMode] = useState<GameMode | null>(null);
  const [hasInProgressGame, setHasInProgressGame] = useState(false);

  useEffect(() => {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return;
    }

    const restoredUser = JSON.parse(raw) as User;
    setCurrentUser(restoredUser);
    void refreshRecords();
  }, []);

  const refreshRecords = async () => {
    setError("");
    const nextRecords = await api.fetchResults();
    setRecords(nextRecords);
  };

  const login = async ({ username, password }: Credentials) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await api.login(username, password);
      setCurrentUser(response.user);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(response.user));
      await refreshRecords();
    } catch (loginError) {
      setError("ログインに失敗しました。バックエンドが起動しているか確認してください。");
      throw loginError;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async ({ username, password, displayName }: Credentials) => {
    setIsLoading(true);
    setError("");

    try {
      const response = await api.register(username, password, displayName || username);
      setCurrentUser(response.user);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(response.user));
      await refreshRecords();
    } catch (registerError) {
      setError("登録に失敗しました。バックエンドが起動しているか確認してください。");
      throw registerError;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = () => {
    setCurrentUser(null);
    setRecords([]);
    setError("");
    setActiveGameMode(null);
    setHasInProgressGame(false);
    window.localStorage.removeItem(STORAGE_KEY);
  };

  const addResult = async (mode: GameMode, result: MatchResult, opponent: string) => {
    if (!currentUser) {
      throw new Error("Current user is required");
    }

    setIsLoading(true);
    setError("");

    try {
      const game = await api.createGame(mode, currentUser.username, opponent);
      await api.finishGame(game.id, result === "LOSE" ? opponent : currentUser.username, result);
      await refreshRecords();
    } catch (saveError) {
      setError("対局結果の保存に失敗しました。バックエンドが起動しているか確認してください。");
      throw saveError;
    } finally {
      setIsLoading(false);
    }
  };

  const setGameProgress = (mode: GameMode, inProgress: boolean) => {
    setActiveGameMode(mode);
    setHasInProgressGame(inProgress);
  };

  const clearGameProgress = () => {
    setActiveGameMode(null);
    setHasInProgressGame(false);
  };

  const value = {
    currentUser,
    records,
    isLoading,
    error,
    activeGameMode,
    hasInProgressGame,
    login,
    register,
    logout,
    refreshRecords,
    addResult,
    setGameProgress,
    clearGameProgress
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useAppState() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("AppContext is not available");
  }
  return context;
}
