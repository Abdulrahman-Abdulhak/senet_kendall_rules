import { randomInt } from "../../../utils";
import { getLegalMoves } from "../../../engine/move";
import type { GameState } from "../../../engine/GameState";
import type { Move, Player, StickThrow } from "../../../engine/types";

type DecideRandomParams = {
  state: GameState;
  player: Player;
  throwValue: StickThrow;
};

export function decideRandomMove({
  state,
  player,
  throwValue,
}: DecideRandomParams): Move | null {
  const moves = getLegalMoves(state, player, throwValue);
  if (!moves.length) {
    return null;
  }

  const index = randomInt(0, moves.length - 1);
  return moves[index];
}
