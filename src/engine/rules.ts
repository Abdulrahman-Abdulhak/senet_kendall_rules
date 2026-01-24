import {
  HAPPINESS_CELL,
  HORUS_CELL,
  RE_ATOUM_CELL,
  REBIRTH_CELL,
  SAFE_SQUARES,
  SPECIAL_SQUARES,
  THREE_TRUTHS_CELL,
  WATER_CELL,
} from "./constants";
import type { StickThrow } from "./types";
import { GameState } from "./GameState";

export function isSpecialSquare(index: number) {
  return SPECIAL_SQUARES.includes(index as (typeof SPECIAL_SQUARES)[number]);
}

export function isSafeSquare(index: number) {
  return SAFE_SQUARES.includes(index as (typeof SAFE_SQUARES)[number]);
}

export type PromotionRequirement = StickThrow | "ANY";

export function getPromotionRequirement(
  square: number,
): PromotionRequirement | null {
  if (square === THREE_TRUTHS_CELL) {
    return 3;
  }
  if (square === RE_ATOUM_CELL) {
    return 2;
  }
  if (square === HORUS_CELL) {
    return "ANY";
  }
  return null;
}

export function canPromoteFrom(square: number, throwValue: StickThrow) {
  const requirement = getPromotionRequirement(square);
  if (!requirement) return false;
  if (requirement === "ANY") return true;

  return requirement === throwValue;
}

export function getRebirthSquare(state: GameState) {
  for (let square = REBIRTH_CELL; square >= 0; square -= 1) {
    if (!state.isOccupied(square)) {
      return square;
    }
  }

  return REBIRTH_CELL;
}

export function computeTargetSquare(
  from: number,
  steps: StickThrow,
): number | null {
  const target = from + steps;

  if (from < HAPPINESS_CELL) {
    if (target > HAPPINESS_CELL) {
      return null;
    }
    return target;
  }

  if (target > HORUS_CELL) {
    return null;
  }

  return target;
}

export function resolveWaterSquare(state: GameState, targetSquare: number) {
  if (targetSquare !== WATER_CELL) {
    return targetSquare;
  }

  return getRebirthSquare(state);
}
