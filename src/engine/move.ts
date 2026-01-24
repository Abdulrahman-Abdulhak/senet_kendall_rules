import { PIECES_PER_PLAYER, WATER_CELL } from "./constants";
import { GameState } from "./GameState";
import type { Move, Player, StickThrow } from "./types";
import {
  canPromoteFrom,
  computeTargetSquare,
  getPromotionRequirement,
  getRebirthSquare,
  resolveWaterSquare,
} from "./rules";

export function getLegalMoves(
  state: GameState,
  player: Player,
  throwValue: StickThrow,
) {
  const moves: Move[] = [];

  state.getPiecesByPlayer(player).forEach((piece) => {
    if (typeof piece.position !== "number") {
      return;
    }

    const promotionRequirement = getPromotionRequirement(piece.position);
    if (promotionRequirement && canPromoteFrom(piece.position, throwValue)) {
      moves.push({
        pieceId: piece.id,
        from: piece.position,
        to: piece.position,
        exit: true,
      });
    }

    const target = computeTargetSquare(piece.position, throwValue);
    if (!target) {
      return;
    }

    const occupant = state.getPieceAt(target);
    if (occupant) {
      if (occupant.owner === player) {
        return;
      }
      moves.push({
        pieceId: piece.id,
        from: piece.position,
        to: target,
        swapWith: occupant.id,
      });
      return;
    }

    moves.push({
      pieceId: piece.id,
      from: piece.position,
      to: target,
    });
  });

  return moves;
}

export function applyMissedPromotion(
  stateBefore: GameState,
  stateAfter: GameState,
  player: Player,
  movedPieceId?: string,
) {
  const events: string[] = [];

  stateBefore.getPiecesByPlayer(player).forEach((piece) => {
    if (typeof piece.position !== "number") {
      return;
    }

    if (!getPromotionRequirement(piece.position)) {
      return;
    }

    if (movedPieceId && piece.id === movedPieceId) {
      return;
    }

    const rebirthPiece = stateAfter.getPieceById(piece.id);
    if (!rebirthPiece || typeof rebirthPiece.position !== "number") {
      return;
    }

    const target = getRebirthSquare(stateAfter);
    const from = rebirthPiece.position;
    rebirthPiece.position = target;
    events.push(`${rebirthPiece.id} returned to rebirth from ${from}`);
  });

  return events;
}

export function applyMove(
  state: GameState,
  move: Move,
  context?: { player: Player; throwValue: StickThrow },
) {
  const nextState = state.clone();
  const piece = nextState.getPieceById(move.pieceId);
  const events: string[] = [];

  if (!piece || typeof piece.position !== "number") {
    return { nextState, events };
  }

  const from = piece.position;

  if (move.exit) {
    piece.position = "OFF";
    piece.promoted = true;
    events.push(`${piece.id} promoted from ${from}`);
    events.push(
      `Player ${piece.owner} score ${nextState.getExitedCount(piece.owner)}`,
    );
  } else {
    const target = move.to;
    const occupant = nextState.getPieceAt(target);

    if (move.swapWith && occupant && occupant.id === move.swapWith) {
      occupant.position = from;
      piece.position = target;
      events.push(`${piece.id} swapped with ${occupant.id}`);
    } else {
      piece.position = target;
      events.push(`${piece.id} moved to ${target}`);
    }

    if (target === WATER_CELL) {
      const resolved = resolveWaterSquare(nextState, target);
      if (resolved !== target) {
        piece.position = resolved;
        events.push(`${piece.id} fell to ${resolved}`);
      }
    }
  }

  if (context) {
    const rebirthEvents = applyMissedPromotion(
      state,
      nextState,
      context.player,
      move.pieceId,
    );
    events.push(...rebirthEvents);
  }

  return { nextState, events };
}

export function getWinner(state: GameState) {
  const aExited = state.getExitedCount("A");
  const bExited = state.getExitedCount("B");

  if (aExited >= PIECES_PER_PLAYER) {
    return "A";
  }
  if (bExited >= PIECES_PER_PLAYER) {
    return "B";
  }

  return null;
}
