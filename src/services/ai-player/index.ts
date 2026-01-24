import type { GameState } from "../../engine/GameState";
import type { Move, Player, StickThrow } from "../../engine/types";
import { decideExpectiminimax } from "./expectiminimax";
import { decideRandomMove } from "./random";

export type AgentType = "HUMAN" | "RANDOM" | "EXPECTI_1" | "EXPECTI_2";

type DecideMoveParams = {
  state: GameState;
  player: Player;
  throwValue: StickThrow;
  agent: AgentType;
};

export function decideMove({
  state,
  player,
  throwValue,
  agent,
}: DecideMoveParams): Move | null {
  if (agent === "HUMAN") {
    return null;
  }

  if (agent === "RANDOM") {
    return decideRandomMove({ state, player, throwValue });
  }

  const depth = agent === "EXPECTI_1" ? 1 : 2;
  return decideExpectiminimax({ state, player, throwValue, depth });
}

export function isAiAgent(agent: AgentType) {
  return agent !== "HUMAN";
}
