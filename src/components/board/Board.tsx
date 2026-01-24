import Cell from "./Cell";
import Piece from "./Piece";

export type BoardCell = {
  id: number;
  isSelected?: boolean | null;
  isLegalTarget?: boolean | null;
  isLastMove?: boolean | null;
  isSpecial?: boolean | null;
};

export type BoardPiece = {
  id: string;
  label: string;
  player: "A" | "B";
  cellId: number;
  isSelected?: boolean;
};

type BoardProps = {
  cells: BoardCell[];
  pieces: BoardPiece[];
  onCellClick?: (cellId: number) => void;
  onPieceClick?: (piece: BoardPiece) => void;
};

function Board({ cells, pieces, onCellClick, onPieceClick }: BoardProps) {
  return (
    <div className="board-grid">
      {cells.map((cell) => {
        const cellPieces = pieces.filter((piece) => piece.cellId === cell.id);
        return (
          <Cell
            key={cell.id}
            index={cell.id}
            isSelected={cell.isSelected}
            isLegalTarget={cell.isLegalTarget}
            isLastMove={cell.isLastMove}
            isSpecial={cell.isSpecial}
            onClick={onCellClick}
          >
            {cellPieces.map((piece) => (
              <Piece
                key={piece.id}
                label={piece.label}
                player={piece.player}
                isSelected={piece.isSelected}
                onClick={() => onPieceClick?.(piece)}
              />
            ))}
          </Cell>
        );
      })}
    </div>
  );
}

export default Board;
