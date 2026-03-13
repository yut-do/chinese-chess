import {
  countPieces,
  createInitialBoard,
  describePosition,
  getLegalMoves,
  resolveMove
} from "../src/features/game/engine.ts";

function assert(condition, message) {
  if (!condition) {
    throw new Error(message);
  }
}

const board = createInitialBoard();

assert(countPieces(board) === 32, "Initial board should contain 32 pieces");

const redSoldierMoves = getLegalMoves(board, { row: 6, col: 0 }).map(describePosition);
assert(
  redSoldierMoves.length === 1 && redSoldierMoves[0] === "5,0",
  `Red soldier should only move forward at start, got: ${redSoldierMoves.join(" | ")}`
);

const redHorseMoves = getLegalMoves(board, { row: 9, col: 1 }).map(describePosition).sort();
assert(
  redHorseMoves.join("|") === ["7,0", "7,2"].join("|"),
  `Red horse initial moves are wrong: ${redHorseMoves.join(" | ")}`
);

const redCannonMoves = getLegalMoves(board, { row: 7, col: 1 }).map(describePosition);
assert(
  redCannonMoves.includes("0,1"),
  "Red cannon should be able to capture the black horse through one screen"
);

const moved = resolveMove(board, { row: 6, col: 0 }, { row: 5, col: 0 }, "RED");
assert(moved, "A forward soldier move should resolve");
assert(moved.nextTurn === "BLACK", "Turn should switch after a legal move");
assert(moved.board[5][0]?.kind === "SOLDIER", "Soldier should land on the destination square");
assert(moved.board[6][0] === null, "Original square should become empty");

console.log("engine smoke test passed");
