import {
  applyMissedPromotion,
  applyMove,
  getLegalMoves,
  getWinner,
} from "../../../engine/move";
import { getStickThrowProbabilities } from "../../../engine/stick-throw";
import type { GameState } from "../../../engine/GameState";
import type { Move, Player, StickThrow } from "../../../engine/types";
import { evaluateState, otherPlayer } from "./heuristics";

type DecideExpectiParams = {
  state: GameState;
  player: Player;
  throwValue: StickThrow;
  depth: number;
};

export function decideExpectiminimax({
  state,
  player,
  throwValue,
  depth,
}: DecideExpectiParams): Move | null {
  const moves = getLegalMoves(state, player, throwValue);
  if (!moves.length) {
    return null;
  }

  let bestMove: Move | null = null;
  let bestScore = -Infinity;

  moves.forEach((move) => {
    const { nextState } = applyMove(state, move, { player, throwValue });
    const nextPlayer = otherPlayer(player);
    const score = expectiValue(nextState, nextPlayer, depth - 1, player);

    if (score > bestScore || !bestMove) {
      bestScore = score;
      bestMove = move;
    }
  });

  return bestMove;
}

function expectiValue(
  state: GameState,
  playerToAct: Player,
  depth: number,
  rootPlayer: Player,
) {
  const winner = getWinner(state);
  if (winner) {
    return winner === rootPlayer ? 1_000_000 : -1_000_000;
  }

  if (depth <= 0) {
    return evaluateState(state, rootPlayer);
  }

  const probabilities = getStickThrowProbabilities();
  let expected = 0;

  probabilities.forEach(({ value, p }) => {
    const moves = getLegalMoves(state, playerToAct, value);
    if (!moves.length) {
      applyMissedPromotion(state, state, playerToAct);
      const nextPlayer = otherPlayer(playerToAct);
      expected += p * expectiValue(state, nextPlayer, depth - 1, rootPlayer);
      return;
    }

    const isMax = playerToAct === rootPlayer;
    let best = isMax ? -Infinity : Infinity;

    moves.forEach((move) => {
      const { nextState } = applyMove(state, move, {
        player: playerToAct,
        throwValue: value,
      });
      const nextPlayer = otherPlayer(playerToAct);
      const score = expectiValue(nextState, nextPlayer, depth - 1, rootPlayer);
      best = isMax ? Math.max(best, score) : Math.min(best, score);
    });

    expected += p * best;
  });

  return expected;
}
