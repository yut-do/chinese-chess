import type { BoardState, Position } from "./engine";

type GameBoardProps = {
  board: BoardState;
  currentTurn: "RED" | "BLACK";
  selectedCell: Position | null;
  legalMoves: Position[];
  disabled?: boolean;
  onCellClick: (position: Position) => void;
};

function isSelected(selectedCell: Position | null, row: number, col: number) {
  return selectedCell?.row === row && selectedCell?.col === col;
}

function isLegalTarget(legalMoves: Position[], row: number, col: number) {
  return legalMoves.some((move) => move.row === row && move.col === col);
}

const BOARD_GEOMETRY = {
  startX: 40,
  startY: 40,
  gapX: 70,
  gapY: 70,
  riverGap: 42,
  width: 640,
  height: 752
};

function getPoint(row: number, col: number) {
  const { startX, startY, gapX, gapY, riverGap } = BOARD_GEOMETRY;
  return {
    x: startX + col * gapX,
    y: startY + row * gapY + (row >= 5 ? riverGap : 0)
  };
}

function renderHorizontalLines() {
  return Array.from({ length: 10 }, (_, row) => {
    const left = getPoint(row, 0);
    const right = getPoint(row, 8);
    return (
      <line
        className="board-line"
        key={`h-${row}`}
        x1={left.x}
        x2={right.x}
        y1={left.y}
        y2={right.y}
      />
    );
  });
}

function renderVerticalLines() {
  return Array.from({ length: 9 }, (_, col) => {
    const top = getPoint(0, col);
    const upperRiver = getPoint(4, col);
    const lowerRiver = getPoint(5, col);
    const bottom = getPoint(9, col);

    if (col === 0 || col === 8) {
      return (
        <line
          className="board-line"
          key={`v-${col}`}
          x1={top.x}
          x2={bottom.x}
          y1={top.y}
          y2={bottom.y}
        />
      );
    }

    return (
      <g key={`v-${col}`}>
        <line
          className="board-line"
          x1={top.x}
          x2={upperRiver.x}
          y1={top.y}
          y2={upperRiver.y}
        />
        <line
          className="board-line"
          x1={lowerRiver.x}
          x2={bottom.x}
          y1={lowerRiver.y}
          y2={bottom.y}
        />
      </g>
    );
  });
}

function renderPalaces() {
  const topLeft = getPoint(0, 3);
  const topRight = getPoint(0, 5);
  const topBottomLeft = getPoint(2, 3);
  const topBottomRight = getPoint(2, 5);
  const bottomTopLeft = getPoint(7, 3);
  const bottomTopRight = getPoint(7, 5);
  const bottomLeft = getPoint(9, 3);
  const bottomRight = getPoint(9, 5);

  return (
    <>
      <line className="board-line" x1={topLeft.x} y1={topLeft.y} x2={topBottomRight.x} y2={topBottomRight.y} />
      <line className="board-line" x1={topRight.x} y1={topRight.y} x2={topBottomLeft.x} y2={topBottomLeft.y} />
      <line className="board-line" x1={bottomTopLeft.x} y1={bottomTopLeft.y} x2={bottomRight.x} y2={bottomRight.y} />
      <line className="board-line" x1={bottomTopRight.x} y1={bottomTopRight.y} x2={bottomLeft.x} y2={bottomLeft.y} />
    </>
  );
}

function renderMarkerArm(x: number, y: number, horizontal: number, vertical: number, key: string) {
  return (
    <g className="board-marker" key={key}>
      <line x1={x} x2={x + horizontal} y1={y} y2={y} />
      <line x1={x} x2={x} y1={y} y2={y + vertical} />
    </g>
  );
}

function renderMarker(row: number, col: number, variant: "FULL" | "LEFT" | "RIGHT") {
  const point = getPoint(row, col);
  const offset = 16;
  const reach = 10;
  const arms = [];

  if (variant !== "LEFT") {
    arms.push(renderMarkerArm(point.x - offset, point.y - offset, -reach, -reach, `${row}-${col}-tl`));
    arms.push(renderMarkerArm(point.x - offset, point.y + offset, -reach, reach, `${row}-${col}-bl`));
  }

  if (variant !== "RIGHT") {
    arms.push(renderMarkerArm(point.x + offset, point.y - offset, reach, -reach, `${row}-${col}-tr`));
    arms.push(renderMarkerArm(point.x + offset, point.y + offset, reach, reach, `${row}-${col}-br`));
  }

  return <g key={`marker-${row}-${col}`}>{arms}</g>;
}

function renderMarkers() {
  const markers: Array<ReturnType<typeof renderMarker>> = [];

  markers.push(renderMarker(2, 1, "FULL"));
  markers.push(renderMarker(2, 7, "FULL"));
  markers.push(renderMarker(7, 1, "FULL"));
  markers.push(renderMarker(7, 7, "FULL"));

  [3, 6].forEach((row) => {
    markers.push(renderMarker(row, 0, "LEFT"));
    markers.push(renderMarker(row, 2, "FULL"));
    markers.push(renderMarker(row, 4, "FULL"));
    markers.push(renderMarker(row, 6, "FULL"));
    markers.push(renderMarker(row, 8, "RIGHT"));
  });

  return markers;
}

export function GameBoard({
  board,
  currentTurn,
  selectedCell,
  legalMoves,
  disabled,
  onCellClick
}: GameBoardProps) {
  return (
    <div className="board-shell">
      <div className="board-header">
        <p>黒方</p>
        <strong>{currentTurn === "RED" ? "先手番" : "後手番"}</strong>
        <p>紅方</p>
      </div>
      <div className="board-surface" role="grid" aria-label="Chinese chess board">
        <svg
          aria-hidden="true"
          className="board-svg"
          viewBox={`0 0 ${BOARD_GEOMETRY.width} ${BOARD_GEOMETRY.height}`}
        >
          <rect
            className="board-frame"
            height={BOARD_GEOMETRY.height - 32}
            rx="16"
            ry="16"
            width={BOARD_GEOMETRY.width - 32}
            x="16"
            y="16"
          />
          {renderHorizontalLines()}
          {renderVerticalLines()}
          {renderPalaces()}
          {renderMarkers()}
          <text className="river-text" x="190" y="398">
            楚河
          </text>
          <text className="river-text" x="378" y="398">
            漢界
          </text>
        </svg>

        {board.map((row, rowIndex) =>
          row.map((piece, colIndex) => (
            <button
              className={[
                "board-cell",
                piece ? "occupied" : "",
                piece?.color === "RED" ? "red-piece" : "",
                piece?.color === "BLACK" ? "black-piece" : "",
                isSelected(selectedCell, rowIndex, colIndex) ? "selected" : "",
                isLegalTarget(legalMoves, rowIndex, colIndex) ? "legal-target" : ""
              ]
                .filter(Boolean)
                .join(" ")}
              disabled={disabled}
              key={`${rowIndex}-${colIndex}`}
              onClick={() => onCellClick({ row: rowIndex, col: colIndex })}
              style={{
                left: `${(getPoint(rowIndex, colIndex).x / BOARD_GEOMETRY.width) * 100}%`,
                top: `${(getPoint(rowIndex, colIndex).y / BOARD_GEOMETRY.height) * 100}%`
              }}
              type="button"
            >
              {piece ? <span className="piece-disc">{piece.label}</span> : <span className="empty-dot" />}
            </button>
          ))
        )}
      </div>
    </div>
  );
}
