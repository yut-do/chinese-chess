import { useEffect, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { GameBoard } from "./GameBoard";
import { useAppState } from "../../state";
import type { GameMode, MatchResult } from "../../types";
import {
  createInitialBoard,
  getLegalMoves,
  getRandomCpuMove,
  resolveMove,
  type PlayerColor,
  type Position
} from "./engine";

export function GamePage() {
  const { mode } = useParams();
  const gameMode = (mode?.toUpperCase() === "CPU" ? "CPU" : "PVP") as GameMode;
  const { addResult, isLoading } = useAppState();
  const [board, setBoard] = useState(createInitialBoard);
  const [currentTurn, setCurrentTurn] = useState<PlayerColor>("RED");
  const [selectedCell, setSelectedCell] = useState<Position | null>(null);
  const [legalMoves, setLegalMoves] = useState<Position[]>([]);
  const [winner, setWinner] = useState<PlayerColor | null>(null);
  const [statusText, setStatusText] = useState("駒を選択して移動してください。");
  const [moveCount, setMoveCount] = useState(0);
  const { setGameProgress, clearGameProgress } = useAppState();
  const previousModeRef = useRef<GameMode | null>(null);

  const resetBoardState = (message: string) => {
    setBoard(createInitialBoard());
    setCurrentTurn("RED");
    setSelectedCell(null);
    setLegalMoves([]);
    setWinner(null);
    setMoveCount(0);
    setStatusText(message);
  };

  const saveResult = async (result: MatchResult) => {
    await addResult(gameMode, result, gameMode === "CPU" ? "CPU Lv.1" : "Local Player 2");
    setMoveCount(0);
    setGameProgress(gameMode, false);
  };

  const resetGame = () => {
    resetBoardState("新しい対局を開始しました。");
    setGameProgress(gameMode, false);
  };

  const commitMove = (from: Position, to: Position, turn: PlayerColor) => {
    const resolution = resolveMove(board, from, to, turn);
    if (!resolution) {
      setStatusText("その移動はできません。");
      return false;
    }

    setBoard(resolution.board);
    setCurrentTurn(resolution.nextTurn);
    setSelectedCell(null);
    setLegalMoves([]);
    setMoveCount((current) => current + 1);

    if (resolution.winner) {
      setWinner(resolution.winner);
      setStatusText(`${resolution.winner === "RED" ? "先手" : "後手"}が將を取って勝利しました。`);
      setGameProgress(gameMode, false);
    } else if (resolution.capturedPiece) {
      setStatusText(
        `${turn === "RED" ? "先手" : "後手"}が ${resolution.capturedPiece.label} を取りました。`
      );
      setGameProgress(gameMode, true);
    } else {
      setStatusText(`${turn === "RED" ? "先手" : "後手"}の移動が完了しました。`);
      setGameProgress(gameMode, true);
    }

    return true;
  };

  const handleCellClick = (position: Position) => {
    if (winner) {
      return;
    }

    if (gameMode === "CPU" && currentTurn === "BLACK") {
      setStatusText("CPUの手番です。");
      return;
    }

    const piece = board[position.row][position.col];
    if (piece?.color === currentTurn) {
      const nextLegalMoves = getLegalMoves(board, position);
      setSelectedCell(position);
      setLegalMoves(nextLegalMoves);
      setStatusText(
        nextLegalMoves.length > 0
          ? `${piece.label} を選択しました。移動先を選んでください。`
          : `${piece.label} は現在動かせません。`
      );
      return;
    }

    if (!selectedCell) {
      setStatusText("先に自分の駒を選択してください。");
      return;
    }

    commitMove(selectedCell, position, currentTurn);
  };

  useEffect(() => {
    setGameProgress(gameMode, moveCount > 0 && !winner);
  }, [gameMode, moveCount, winner]);

  useEffect(() => {
    if (previousModeRef.current === null) {
      previousModeRef.current = gameMode;
      return;
    }

    if (previousModeRef.current !== gameMode) {
      resetBoardState(
        gameMode === "CPU"
          ? "人対CPUに切り替えました。初期配置から開始します。"
          : "人対人に切り替えました。初期配置から開始します。"
      );
      setGameProgress(gameMode, false);
      previousModeRef.current = gameMode;
    }
  }, [gameMode, setGameProgress]);

  useEffect(() => () => clearGameProgress(), [clearGameProgress]);

  useEffect(() => {
    if (gameMode !== "CPU" || currentTurn !== "BLACK" || winner) {
      return;
    }

    const timerId = window.setTimeout(() => {
      const cpuMove = getRandomCpuMove(board, "BLACK");
      if (!cpuMove) {
        setWinner("RED");
        setStatusText("CPUが合法手を失ったため、先手の勝ちです。");
        setGameProgress(gameMode, false);
        return;
      }

      commitMove(cpuMove.from, cpuMove.to, "BLACK");
    }, 450);

    return () => window.clearTimeout(timerId);
  }, [board, currentTurn, gameMode, winner]);

  return (
    <>
      <section className="panel">
        <p className="eyebrow">{gameMode === "CPU" ? "Player vs CPU" : "Player vs Player"}</p>
        <h2>{gameMode === "CPU" ? "CPU戦" : "ローカル2人対局"}</h2>
        <p className="support-copy">
          中国将棋の初期配置と基本移動ルールを反映しています。先手は赤、CPU戦では後手をCPUが担当します。
        </p>
        <div className="control-row">
          <button className="secondary-button" onClick={resetGame}>
            新しい対局
          </button>
          <span className="turn-chip">{currentTurn === "RED" ? "先手番" : "後手番"}</span>
          {winner ? (
            <span className="winner-chip">{winner === "RED" ? "先手勝利" : "後手勝利"}</span>
          ) : null}
        </div>
        <p className="status-copy">{statusText}</p>
        <div className="legend-row">
          <span>赤: 帥 仕 相 傌 俥 炮 兵</span>
          <span>黒: 將 士 象 馬 車 砲 卒</span>
          {gameMode === "CPU" ? <span>CPUは黒を自動で指します</span> : null}
        </div>
      </section>

      <section className="panel wide-panel">
        <GameBoard
          board={board}
          currentTurn={currentTurn}
          disabled={isLoading}
          legalMoves={legalMoves}
          onCellClick={handleCellClick}
          selectedCell={selectedCell}
        />
      </section>

      <section className="panel">
        <p className="eyebrow">Result Actions</p>
        <div className="action-grid result-actions">
          <button
            className="action-card button-card"
            disabled={isLoading}
            onClick={() => void saveResult("WIN")}
          >
            <strong>勝ちとして保存</strong>
            <span>現在のログインユーザー勝利として保存</span>
          </button>
          <button
            className="action-card button-card"
            disabled={isLoading}
            onClick={() => void saveResult("LOSE")}
          >
            <strong>負けとして保存</strong>
            <span>現在のログインユーザー敗北として保存</span>
          </button>
          <button
            className="action-card button-card"
            disabled={isLoading}
            onClick={() => void saveResult("DRAW")}
          >
            <strong>引き分けとして保存</strong>
            <span>途中終了時のMVP確認用</span>
          </button>
        </div>
      </section>

      <section className="panel">
        <p className="eyebrow">Rule Notes</p>
        <p className="support-copy">
          將と帥は九宮内のみ移動、士と仕は斜め1歩、象と相は河を越えずに斜め2歩、馬と傌は蹩馬脚、
          砲と炮は1枚越しで捕獲、兵と卒は前進のみで河を越えると横移動可能です。
        </p>
        <div className="control-row">
          <button
            className="secondary-button"
            onClick={() => {
              setSelectedCell(null);
              setLegalMoves([]);
              setStatusText("選択を解除しました。");
            }}
          >
            選択解除
          </button>
        </div>
      </section>
    </>
  );
}
