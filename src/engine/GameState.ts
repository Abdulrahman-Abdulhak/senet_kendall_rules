import { generateHash } from "../utils";
import { START_POSITIONS } from "./constants";
import { Piece } from "./Piece";
import type { PieceId, Player, SquareIndex } from "./types";

export class GameState {
  pieces: Piece[];

  constructor(pieces?: Piece[]) {
    this.pieces = pieces ?? GameState.createInitialPieces();
  }

  static createInitialPieces() {
    const pieces: Piece[] = [];

    START_POSITIONS.A.forEach((position, index) => {
      pieces.push(new Piece(`A${index + 1}`, "A", position));
    });

    START_POSITIONS.B.forEach((position, index) => {
      pieces.push(new Piece(`B${index + 1}`, "B", position));
    });

    return pieces;
  }

  clone() {
    return new GameState(this.pieces.map((piece) => piece.clone()));
  }

  hash() {
    return generateHash(
      this.pieces
        .slice()
        .sort((a, b) => a.id.localeCompare(b.id))
        .map((piece) => `${piece.id}:${piece.position}:${piece.promoted}`)
        .join("|"),
    );
  }

  toString() {
    return this.pieces
      .slice()
      .sort((a, b) => a.id.localeCompare(b.id))
      .map(
        (piece) => `${piece.id}@${piece.position}${piece.promoted ? "*" : ""}`,
      )
      .join(" ");
  }

  serialize() {
    return this.pieces.map((piece) => ({
      id: piece.id,
      owner: piece.owner,
      position: piece.position,
      promoted: piece.promoted,
    }));
  }

  getPieceById(id: PieceId) {
    return this.pieces.find((piece) => piece.id === id) ?? null;
  }

  getPiecesByPlayer(player: Player) {
    return this.pieces.filter((piece) => piece.owner === player);
  }

  getPieceAt(squareIndex: SquareIndex) {
    return this.pieces.find((piece) => piece.position === squareIndex) ?? null;
  }

  isOccupied(squareIndex: SquareIndex) {
    return this.getPieceAt(squareIndex) !== null;
  }

  getExitedCount(player: Player) {
    return this.pieces.filter(
      (piece) => piece.owner === player && piece.promoted,
    ).length;
  }

  getOnBoardCount(player: Player) {
    return this.pieces.filter(
      (piece) => piece.owner === player && typeof piece.position === "number",
    ).length;
  }
}
