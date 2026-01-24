export type Player = "A" | "B";
export type PieceId = string;
export type SquareIndex = number;
export type StickThrow = 1 | 2 | 3 | 4 | 5;

export type Move = {
  pieceId: PieceId;
  from: number;
  to: number;
  exit?: boolean;
  swapWith?: PieceId;
};

export type GamePhase = "AWAIT_THROW" | "AWAIT_MOVE" | "GAME_OVER";
