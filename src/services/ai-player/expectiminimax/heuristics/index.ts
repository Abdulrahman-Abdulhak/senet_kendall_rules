import { HORUS_CELL, PIECES_PER_PLAYER } from "../../../../engine/constants";
import type { GameState } from "../../../../engine/GameState";
import type { Player } from "../../../../engine/types";

export function otherPlayer(player: Player) {
  return player === "A" ? "B" : "A";
}

export function evaluateState(state: GameState, player: Player) {
  const opponent = otherPlayer(player);

  const scorePlayer = scoreForPlayer(state, player);
  const scoreOpponent = scoreForPlayer(state, opponent);

  return scorePlayer - scoreOpponent;
}

function scoreForPlayer(state: GameState, player: Player) {
  return state.getPiecesByPlayer(player).reduce((total, piece) => {
    if (piece.promoted) {
      return total + 40;
    }
    if (typeof piece.position !== "number") {
      return total;
    }
    if (piece.position === HORUS_CELL) {
      return total + 40;
    }
    if (piece.position < PIECES_PER_PLAYER * 2) {
      return total;
    }
    return total + piece.position;
  }, 0);
}
