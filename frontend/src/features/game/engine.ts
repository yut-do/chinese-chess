export type PlayerColor = "RED" | "BLACK";

export type PieceKind =
  | "GENERAL"
  | "ADVISOR"
  | "ELEPHANT"
  | "HORSE"
  | "CHARIOT"
  | "CANNON"
  | "SOLDIER";

export type Position = {
  row: number;
  col: number;
};

export type Piece = {
  id: string;
  color: PlayerColor;
  kind: PieceKind;
  label: string;
};

export type BoardState = Array<Array<Piece | null>>;

export type MoveResolution = {
  board: BoardState;
  capturedPiece: Piece | null;
  nextTurn: PlayerColor;
  winner: PlayerColor | null;
};

const BOARD_ROWS = 10;
const BOARD_COLS = 9;

const pieceLabels: Record<PlayerColor, Record<PieceKind, string>> = {
  RED: {
    GENERAL: "帥",
    ADVISOR: "仕",
    ELEPHANT: "相",
    HORSE: "傌",
    CHARIOT: "俥",
    CANNON: "炮",
    SOLDIER: "兵"
  },
  BLACK: {
    GENERAL: "將",
    ADVISOR: "士",
    ELEPHANT: "象",
    HORSE: "馬",
    CHARIOT: "車",
    CANNON: "砲",
    SOLDIER: "卒"
  }
};

function createEmptyBoard(): BoardState {
  return Array.from({ length: BOARD_ROWS }, () => Array.from({ length: BOARD_COLS }, () => null));
}

function createPiece(color: PlayerColor, kind: PieceKind, suffix: string): Piece {
  return {
    id: `${color}-${kind}-${suffix}`,
    color,
    kind,
    label: pieceLabels[color][kind]
  };
}

function placePiece(board: BoardState, position: Position, piece: Piece) {
  board[position.row][position.col] = piece;
}

function cloneBoard(board: BoardState): BoardState {
  return board.map((row) => row.slice());
}

function isInsideBoard(position: Position) {
  return (
    position.row >= 0 &&
    position.row < BOARD_ROWS &&
    position.col >= 0 &&
    position.col < BOARD_COLS
  );
}

function isSamePosition(left: Position, right: Position) {
  return left.row === right.row && left.col === right.col;
}

function getPiece(board: BoardState, position: Position) {
  return board[position.row][position.col];
}

function isInsidePalace(position: Position, color: PlayerColor) {
  const validRows = color === "RED" ? [7, 8, 9] : [0, 1, 2];
  return validRows.includes(position.row) && position.col >= 3 && position.col <= 5;
}

function hasCrossedRiver(position: Position, color: PlayerColor) {
  return color === "RED" ? position.row <= 4 : position.row >= 5;
}

function findGeneral(board: BoardState, color: PlayerColor) {
  for (let row = 0; row < BOARD_ROWS; row += 1) {
    for (let col = 0; col < BOARD_COLS; col += 1) {
      const piece = board[row][col];
      if (piece?.color === color && piece.kind === "GENERAL") {
        return { row, col };
      }
    }
  }
  return null;
}

function findFacingGenerals(board: BoardState) {
  const redGeneral = findGeneral(board, "RED");
  const blackGeneral = findGeneral(board, "BLACK");
  if (!redGeneral || !blackGeneral || redGeneral.col !== blackGeneral.col) {
    return false;
  }

  const minRow = Math.min(redGeneral.row, blackGeneral.row);
  const maxRow = Math.max(redGeneral.row, blackGeneral.row);
  for (let row = minRow + 1; row < maxRow; row += 1) {
    if (board[row][redGeneral.col]) {
      return false;
    }
  }

  return true;
}

function getLinearMoves(
  board: BoardState,
  position: Position,
  color: PlayerColor,
  directions: Array<[number, number]>
) {
  const moves: Position[] = [];

  for (const [rowStep, colStep] of directions) {
    let row = position.row + rowStep;
    let col = position.col + colStep;

    while (isInsideBoard({ row, col })) {
      const targetPiece = board[row][col];
      if (!targetPiece) {
        moves.push({ row, col });
      } else {
        if (targetPiece.color !== color) {
          moves.push({ row, col });
        }
        break;
      }

      row += rowStep;
      col += colStep;
    }
  }

  return moves;
}

function getCannonMoves(board: BoardState, position: Position, color: PlayerColor) {
  const moves: Position[] = [];
  const directions: Array<[number, number]> = [
    [1, 0],
    [-1, 0],
    [0, 1],
    [0, -1]
  ];

  for (const [rowStep, colStep] of directions) {
    let row = position.row + rowStep;
    let col = position.col + colStep;
    let jumped = false;

    while (isInsideBoard({ row, col })) {
      const targetPiece = board[row][col];

      if (!jumped) {
        if (!targetPiece) {
          moves.push({ row, col });
        } else {
          jumped = true;
        }
      } else if (targetPiece) {
        if (targetPiece.color !== color) {
          moves.push({ row, col });
        }
        break;
      }

      row += rowStep;
      col += colStep;
    }
  }

  return moves;
}

function getGeneralMoves(board: BoardState, position: Position, color: PlayerColor) {
  const moves: Position[] = [];
  const candidates = [
    { row: position.row + 1, col: position.col },
    { row: position.row - 1, col: position.col },
    { row: position.row, col: position.col + 1 },
    { row: position.row, col: position.col - 1 }
  ];

  for (const candidate of candidates) {
    if (!isInsideBoard(candidate) || !isInsidePalace(candidate, color)) {
      continue;
    }

    const targetPiece = getPiece(board, candidate);
    if (!targetPiece || targetPiece.color !== color) {
      moves.push(candidate);
    }
  }

  const opposingGeneral = findGeneral(board, color === "RED" ? "BLACK" : "RED");
  if (!opposingGeneral || opposingGeneral.col !== position.col) {
    return moves;
  }

  const minRow = Math.min(position.row, opposingGeneral.row);
  const maxRow = Math.max(position.row, opposingGeneral.row);
  let blocked = false;

  for (let row = minRow + 1; row < maxRow; row += 1) {
    if (board[row][position.col]) {
      blocked = true;
      break;
    }
  }

  if (!blocked) {
    moves.push(opposingGeneral);
  }

  return moves;
}

function getAdvisorMoves(board: BoardState, position: Position, color: PlayerColor) {
  const moves: Position[] = [];
  const candidates = [
    { row: position.row + 1, col: position.col + 1 },
    { row: position.row + 1, col: position.col - 1 },
    { row: position.row - 1, col: position.col + 1 },
    { row: position.row - 1, col: position.col - 1 }
  ];

  for (const candidate of candidates) {
    if (!isInsidePalace(candidate, color)) {
      continue;
    }

    const targetPiece = getPiece(board, candidate);
    if (!targetPiece || targetPiece.color !== color) {
      moves.push(candidate);
    }
  }

  return moves;
}

function getElephantMoves(board: BoardState, position: Position, color: PlayerColor) {
  const moves: Position[] = [];
  const candidates = [
    { row: position.row + 2, col: position.col + 2, eye: { row: position.row + 1, col: position.col + 1 } },
    { row: position.row + 2, col: position.col - 2, eye: { row: position.row + 1, col: position.col - 1 } },
    { row: position.row - 2, col: position.col + 2, eye: { row: position.row - 1, col: position.col + 1 } },
    { row: position.row - 2, col: position.col - 2, eye: { row: position.row - 1, col: position.col - 1 } }
  ];

  for (const candidate of candidates) {
    const target = { row: candidate.row, col: candidate.col };
    if (!isInsideBoard(target) || getPiece(board, candidate.eye)) {
      continue;
    }

    if (color === "RED" && target.row < 5) {
      continue;
    }

    if (color === "BLACK" && target.row > 4) {
      continue;
    }

    const targetPiece = getPiece(board, target);
    if (!targetPiece || targetPiece.color !== color) {
      moves.push(target);
    }
  }

  return moves;
}

function getHorseMoves(board: BoardState, position: Position, color: PlayerColor) {
  const moves: Position[] = [];
  const candidates = [
    { target: { row: position.row - 2, col: position.col - 1 }, leg: { row: position.row - 1, col: position.col } },
    { target: { row: position.row - 2, col: position.col + 1 }, leg: { row: position.row - 1, col: position.col } },
    { target: { row: position.row + 2, col: position.col - 1 }, leg: { row: position.row + 1, col: position.col } },
    { target: { row: position.row + 2, col: position.col + 1 }, leg: { row: position.row + 1, col: position.col } },
    { target: { row: position.row - 1, col: position.col - 2 }, leg: { row: position.row, col: position.col - 1 } },
    { target: { row: position.row + 1, col: position.col - 2 }, leg: { row: position.row, col: position.col - 1 } },
    { target: { row: position.row - 1, col: position.col + 2 }, leg: { row: position.row, col: position.col + 1 } },
    { target: { row: position.row + 1, col: position.col + 2 }, leg: { row: position.row, col: position.col + 1 } }
  ];

  for (const candidate of candidates) {
    if (!isInsideBoard(candidate.target) || getPiece(board, candidate.leg)) {
      continue;
    }

    const targetPiece = getPiece(board, candidate.target);
    if (!targetPiece || targetPiece.color !== color) {
      moves.push(candidate.target);
    }
  }

  return moves;
}

function getSoldierMoves(board: BoardState, position: Position, color: PlayerColor) {
  const moves: Position[] = [];
  const forwardStep = color === "RED" ? -1 : 1;
  const forwardPosition = { row: position.row + forwardStep, col: position.col };

  if (isInsideBoard(forwardPosition)) {
    const forwardTarget = getPiece(board, forwardPosition);
    if (!forwardTarget || forwardTarget.color !== color) {
      moves.push(forwardPosition);
    }
  }

  if (!hasCrossedRiver(position, color)) {
    return moves;
  }

  for (const sideStep of [-1, 1]) {
    const sidePosition = { row: position.row, col: position.col + sideStep };
    if (!isInsideBoard(sidePosition)) {
      continue;
    }

    const sideTarget = getPiece(board, sidePosition);
    if (!sideTarget || sideTarget.color !== color) {
      moves.push(sidePosition);
    }
  }

  return moves;
}

function getPseudoMoves(board: BoardState, position: Position) {
  const piece = getPiece(board, position);
  if (!piece) {
    return [];
  }

  switch (piece.kind) {
    case "GENERAL":
      return getGeneralMoves(board, position, piece.color);
    case "ADVISOR":
      return getAdvisorMoves(board, position, piece.color);
    case "ELEPHANT":
      return getElephantMoves(board, position, piece.color);
    case "HORSE":
      return getHorseMoves(board, position, piece.color);
    case "CHARIOT":
      return getLinearMoves(
        board,
        position,
        piece.color,
        [
          [1, 0],
          [-1, 0],
          [0, 1],
          [0, -1]
        ]
      );
    case "CANNON":
      return getCannonMoves(board, position, piece.color);
    case "SOLDIER":
      return getSoldierMoves(board, position, piece.color);
    default:
      return [];
  }
}

function applyMove(board: BoardState, from: Position, to: Position) {
  const nextBoard = cloneBoard(board);
  const movingPiece = nextBoard[from.row][from.col];
  const capturedPiece = nextBoard[to.row][to.col];
  nextBoard[to.row][to.col] = movingPiece;
  nextBoard[from.row][from.col] = null;
  return { nextBoard, capturedPiece };
}

function isSquareAttacked(board: BoardState, square: Position, byColor: PlayerColor) {
  for (let row = 0; row < BOARD_ROWS; row += 1) {
    for (let col = 0; col < BOARD_COLS; col += 1) {
      const piece = board[row][col];
      if (!piece || piece.color !== byColor) {
        continue;
      }

      const moves = getPseudoMoves(board, { row, col });
      if (moves.some((move) => isSamePosition(move, square))) {
        return true;
      }
    }
  }

  return false;
}

function isInCheck(board: BoardState, color: PlayerColor) {
  const generalPosition = findGeneral(board, color);
  if (!generalPosition) {
    return true;
  }

  const opponent = color === "RED" ? "BLACK" : "RED";
  return isSquareAttacked(board, generalPosition, opponent);
}

function getWinner(board: BoardState) {
  const redGeneral = findGeneral(board, "RED");
  const blackGeneral = findGeneral(board, "BLACK");

  if (!redGeneral) {
    return "BLACK";
  }

  if (!blackGeneral) {
    return "RED";
  }

  return null;
}

export function createInitialBoard() {
  const board = createEmptyBoard();

  const backRank: PieceKind[] = [
    "CHARIOT",
    "HORSE",
    "ELEPHANT",
    "ADVISOR",
    "GENERAL",
    "ADVISOR",
    "ELEPHANT",
    "HORSE",
    "CHARIOT"
  ];

  backRank.forEach((kind, col) => {
    placePiece(board, { row: 0, col }, createPiece("BLACK", kind, `0-${col}`));
    placePiece(board, { row: 9, col }, createPiece("RED", kind, `9-${col}`));
  });

  placePiece(board, { row: 2, col: 1 }, createPiece("BLACK", "CANNON", "2-1"));
  placePiece(board, { row: 2, col: 7 }, createPiece("BLACK", "CANNON", "2-7"));
  placePiece(board, { row: 7, col: 1 }, createPiece("RED", "CANNON", "7-1"));
  placePiece(board, { row: 7, col: 7 }, createPiece("RED", "CANNON", "7-7"));

  [0, 2, 4, 6, 8].forEach((col) => {
    placePiece(board, { row: 3, col }, createPiece("BLACK", "SOLDIER", `3-${col}`));
    placePiece(board, { row: 6, col }, createPiece("RED", "SOLDIER", `6-${col}`));
  });

  return board;
}

export function getLegalMoves(board: BoardState, position: Position) {
  const piece = getPiece(board, position);
  if (!piece) {
    return [];
  }

  return getPseudoMoves(board, position).filter((target) => {
    const { nextBoard } = applyMove(board, position, target);
    return !findFacingGenerals(nextBoard) && !isInCheck(nextBoard, piece.color);
  });
}

export function resolveMove(
  board: BoardState,
  from: Position,
  to: Position,
  currentTurn: PlayerColor
): MoveResolution | null {
  const movingPiece = getPiece(board, from);
  if (!movingPiece || movingPiece.color !== currentTurn) {
    return null;
  }

  const legalMoves = getLegalMoves(board, from);
  if (!legalMoves.some((move) => isSamePosition(move, to))) {
    return null;
  }

  const { nextBoard, capturedPiece } = applyMove(board, from, to);
  const winner = getWinner(nextBoard);

  return {
    board: nextBoard,
    capturedPiece,
    nextTurn: currentTurn === "RED" ? "BLACK" : "RED",
    winner
  };
}

export function getAllLegalMoves(board: BoardState, color: PlayerColor) {
  const moves: Array<{ from: Position; to: Position }> = [];

  for (let row = 0; row < BOARD_ROWS; row += 1) {
    for (let col = 0; col < BOARD_COLS; col += 1) {
      const piece = board[row][col];
      if (!piece || piece.color !== color) {
        continue;
      }

      for (const target of getLegalMoves(board, { row, col })) {
        moves.push({
          from: { row, col },
          to: target
        });
      }
    }
  }

  return moves;
}

export function getRandomCpuMove(board: BoardState, color: PlayerColor) {
  const allMoves = getAllLegalMoves(board, color);
  if (allMoves.length === 0) {
    return null;
  }

  const index = Math.floor(Math.random() * allMoves.length);
  return allMoves[index];
}

export function countPieces(board: BoardState) {
  return board.flat().filter(Boolean).length;
}

export function describePosition(position: Position) {
  return `${position.row},${position.col}`;
}
