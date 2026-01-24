import type { Player, SquareIndex } from "./types";

export type PiecePosition = SquareIndex | "OFF";

export class Piece {
  id: string;
  owner: Player;
  position: PiecePosition;
  promoted: boolean;

  constructor(
    id: string,
    owner: Player,
    position: PiecePosition,
    promoted = false
  ) {
    this.id = id;
    this.owner = owner;
    this.position = position;
    this.promoted = promoted;
  }

  clone() {
    return new Piece(this.id, this.owner, this.position, this.promoted);
  }
}
