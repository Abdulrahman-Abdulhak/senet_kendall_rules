import { create } from "zustand";

import { GameState } from "../../engine/GameState";
import {
  applyMove,
  applyMissedPromotion,
  getLegalMoves,
  getWinner,
} from "../../engine/move";
import { HORUS_CELL } from "../../engine/constants";
import { sampleStickThrow } from "../../engine/stick-throw";
import type { GamePhase, Move, Player, StickThrow } from "../../engine/types";
import { decideMove, isAiAgent, type AgentType } from "../../services/ai-player";

export type GameMode = "PVP" | "PVAI" | "AIVAI";

type SpeedSettings = {
  framesPerStep: number;
  autoplay: boolean;
};

type GameStoreState = {
  gameState: GameState;
  currentPlayer: Player;
  phase: GamePhase;
  lastThrow: StickThrow | null;
  selectedPieceId: string | null;
  legalMoves: Move[];
  mode: GameMode;
  agents: Record<Player, AgentType>;
  speed: SpeedSettings;
  moveLog: string[];
  lastMove: Move | null;
  winner: Player | "DRAW" | null;
};

type GameStoreActions = {
  resetGame: () => void;
  setMode: (mode: GameMode) => void;
  setAgent: (player: Player, agent: AgentType) => void;
  setSpeed: (framesPerStep: number) => void;
  setAutoplay: (value: boolean) => void;
  toggleAutoplay: () => void;
  throwSticks: () => void;
  selectPiece: (pieceId: string | null) => void;
  playMove: (move: Move) => void;
  stepAutoplay: () => void;
  finishGameInstant: () => void;
};

type GameStore = GameStoreState & GameStoreActions;

const INITIAL_SPEED: SpeedSettings = {
  framesPerStep: 36,
  autoplay: false,
};

const INITIAL_AGENTS: Record<Player, AgentType> = {
  A: "HUMAN",
  B: "HUMAN",
};

function createInitialState(): GameStoreState {
  return {
    gameState: new GameState(),
    currentPlayer: "A",
    phase: "AWAIT_THROW",
    lastThrow: null,
    selectedPieceId: null,
    legalMoves: [],
    mode: "PVP",
    agents: { ...INITIAL_AGENTS },
    speed: { ...INITIAL_SPEED },
    moveLog: ["Game ready"],
    lastMove: null,
    winner: null,
  };
}

function otherPlayer(player: Player) {
  return player === "A" ? "B" : "A";
}

function findMove(moves: Move[], target: Move) {
  return moves.find(
    (move) =>
      move.pieceId === target.pieceId &&
      move.from === target.from &&
      move.to === target.to &&
      Boolean(move.exit) === Boolean(target.exit)
  );
}

export const useGameStore = create<GameStore>((set, get) => ({
  ...createInitialState(),

  resetGame: () => {
    set((state) => ({
      gameState: new GameState(),
      currentPlayer: "A",
      phase: "AWAIT_THROW",
      lastThrow: null,
      selectedPieceId: null,
      legalMoves: [],
      moveLog: ["Game reset"],
      lastMove: null,
      winner: null,
      mode: state.mode,
      agents: { ...state.agents },
      speed: { ...state.speed },
    }));
  },

  setMode: (mode) => {
    set((state) => {
      let agents = { ...state.agents };
      let speed = { ...state.speed };

      if (mode === "PVP") {
        agents = { A: "HUMAN", B: "HUMAN" };
        speed.autoplay = false;
      }

      if (mode === "PVAI") {
        agents = {
          A: "HUMAN",
          B: state.agents.B === "HUMAN" ? "RANDOM" : state.agents.B,
        };
        speed.autoplay = true;
      }

      if (mode === "AIVAI") {
        agents = {
          A: state.agents.A === "HUMAN" ? "RANDOM" : state.agents.A,
          B: state.agents.B === "HUMAN" ? "RANDOM" : state.agents.B,
        };
        speed.autoplay = false;
      }

      return { mode, agents, speed };
    });
  },

  setAgent: (player, agent) => {
    set((state) => {
      if (state.mode === "PVP") {
        return { agents: { A: "HUMAN", B: "HUMAN" } };
      }

      if (state.mode === "PVAI") {
        if (player === "A") {
          return { agents: { ...state.agents, A: "HUMAN" } };
        }
        return {
          agents: {
            ...state.agents,
            B: agent === "HUMAN" ? "RANDOM" : agent,
          },
        };
      }

      if (state.mode === "AIVAI") {
        return {
          agents: {
            ...state.agents,
            [player]: agent === "HUMAN" ? "RANDOM" : agent,
          },
        };
      }

      return { agents: { ...state.agents, [player]: agent } };
    });
  },

  setSpeed: (framesPerStep) => {
    set((state) => ({
      speed: {
        ...state.speed,
        framesPerStep,
      },
    }));
  },

  setAutoplay: (value) => {
    set((state) => ({
      speed: {
        ...state.speed,
        autoplay: value,
      },
    }));
  },

  toggleAutoplay: () => {
    set((state) => ({
      speed: {
        ...state.speed,
        autoplay: !state.speed.autoplay,
      },
    }));
  },

  throwSticks: () => {
    set((state) => {
      if (state.phase !== "AWAIT_THROW" || state.winner) {
        return state;
      }

      const throwValue = sampleStickThrow();
      const nextState = state.gameState.clone();
      const moves = getLegalMoves(nextState, state.currentPlayer, throwValue);
      const moveLog = state.moveLog.concat(
        `Player ${state.currentPlayer} threw ${throwValue}`
      );

      const nextMoveLog = moveLog;

      if (!moves.length) {
        const rebirthEvents = applyMissedPromotion(
          state.gameState,
          nextState,
          state.currentPlayer
        );
        const nextPlayer = otherPlayer(state.currentPlayer);
        return {
          ...state,
          gameState: nextState,
          currentPlayer: nextPlayer,
          phase: "AWAIT_THROW",
          lastThrow: null,
          selectedPieceId: null,
          legalMoves: [],
          moveLog: nextMoveLog
            .concat(rebirthEvents)
            .concat(`No legal moves for Player ${state.currentPlayer}`),
        };
      }

      return {
        ...state,
        gameState: nextState,
        phase: "AWAIT_MOVE",
        lastThrow: throwValue,
        selectedPieceId: null,
        legalMoves: [],
        moveLog: nextMoveLog,
      };
    });
  },

  selectPiece: (pieceId) => {
    const state = get();
    if (state.phase !== "AWAIT_MOVE" || !state.lastThrow) {
      return;
    }

    if (!pieceId || pieceId === state.selectedPieceId) {
      set({ selectedPieceId: null, legalMoves: [] });
      return;
    }

    const piece = state.gameState.getPieceById(pieceId);
    if (
      !piece ||
      piece.owner !== state.currentPlayer ||
      typeof piece.position !== "number"
    ) {
      return;
    }

    if (piece.position === HORUS_CELL) {
      state.playMove({
        pieceId,
        from: piece.position,
        to: piece.position,
        exit: true,
      });
      return;
    }

    const moves = getLegalMoves(
      state.gameState,
      state.currentPlayer,
      state.lastThrow
    ).filter((move) => move.pieceId === pieceId);

    set({
      selectedPieceId: pieceId,
      legalMoves: moves,
    });
  },

  playMove: (move) => {
    set((state) => {
      if (state.phase !== "AWAIT_MOVE" || !state.lastThrow) {
        return state;
      }

      const allMoves = getLegalMoves(
        state.gameState,
        state.currentPlayer,
        state.lastThrow
      );
      const resolvedMove = findMove(allMoves, move);
      if (!resolvedMove) {
        return state;
      }

      const { nextState, events } = applyMove(state.gameState, resolvedMove, {
        player: state.currentPlayer,
        throwValue: state.lastThrow,
      });
      const winner = getWinner(nextState);
      const moveLog = state.moveLog.concat(events);

      if (winner) {
        return {
          ...state,
          gameState: nextState,
          phase: "GAME_OVER",
          lastThrow: null,
          selectedPieceId: null,
          legalMoves: [],
          moveLog: moveLog.concat(`Player ${winner} wins`),
          winner,
          lastMove: resolvedMove,
        };
      }

      const nextPlayer = otherPlayer(state.currentPlayer);

      return {
        ...state,
        gameState: nextState,
        currentPlayer: nextPlayer,
        phase: "AWAIT_THROW",
        lastThrow: null,
        selectedPieceId: null,
        legalMoves: [],
        moveLog,
        lastMove: resolvedMove,
      };
    });
  },

  stepAutoplay: () => {
    const state = get();
    if (state.phase === "GAME_OVER" || state.winner) {
      return;
    }

    const agent = state.agents[state.currentPlayer];
    if (!isAiAgent(agent)) {
      return;
    }

    if (state.phase === "AWAIT_THROW") {
      state.throwSticks();
      return;
    }

    if (state.phase === "AWAIT_MOVE" && state.lastThrow) {
      const move = decideMove({
        state: state.gameState,
        player: state.currentPlayer,
        throwValue: state.lastThrow,
        agent,
      });

      if (!move) {
        set((prev) => {
          const nextState = prev.gameState.clone();
          const rebirthEvents = applyMissedPromotion(
            prev.gameState,
            nextState,
            prev.currentPlayer
          );

          return {
            ...prev,
            gameState: nextState,
            currentPlayer: otherPlayer(prev.currentPlayer),
            phase: "AWAIT_THROW",
            lastThrow: null,
            selectedPieceId: null,
            legalMoves: [],
            moveLog: prev.moveLog
              .concat(rebirthEvents)
              .concat(`No legal moves for Player ${prev.currentPlayer}`),
          };
        });
        return;
      }

      state.playMove(move);
    }
  },

  finishGameInstant: () => {
    const maxPlies = 5000;
    let iterations = 0;

    let {
      gameState,
      currentPlayer,
      phase,
      lastThrow,
      moveLog,
      lastMove,
      winner,
      agents,
      mode,
      speed,
    } = get();

    while (phase !== "GAME_OVER" && iterations < maxPlies) {
      if (phase === "AWAIT_THROW") {
        lastThrow = sampleStickThrow();
        gameState = gameState.clone();
        moveLog = moveLog.concat(`Player ${currentPlayer} threw ${lastThrow}`);

        const moves = getLegalMoves(gameState, currentPlayer, lastThrow);
        if (!moves.length) {
          const rebirthEvents = applyMissedPromotion(
            gameState,
            gameState,
            currentPlayer
          );
          moveLog = moveLog.concat(
            `No legal moves for Player ${currentPlayer}`
          );
          moveLog = moveLog.concat(rebirthEvents);
          currentPlayer = otherPlayer(currentPlayer);
          phase = "AWAIT_THROW";
          lastThrow = null;
        } else {
          phase = "AWAIT_MOVE";
        }
      } else if (phase === "AWAIT_MOVE" && lastThrow) {
        const agent = isAiAgent(agents[currentPlayer])
          ? agents[currentPlayer]
          : "RANDOM";

        const move = decideMove({
          state: gameState,
          player: currentPlayer,
          throwValue: lastThrow,
          agent,
        });

        if (!move) {
          const rebirthEvents = applyMissedPromotion(
            gameState,
            gameState,
            currentPlayer
          );
          moveLog = moveLog.concat(
            `No legal moves for Player ${currentPlayer}`
          );
          moveLog = moveLog.concat(rebirthEvents);
          currentPlayer = otherPlayer(currentPlayer);
          phase = "AWAIT_THROW";
          lastThrow = null;
        } else {
          const { nextState, events } = applyMove(gameState, move, {
            player: currentPlayer,
            throwValue: lastThrow,
          });
          gameState = nextState;
          lastMove = move;
          moveLog = moveLog.concat(events);

          const winnerNow = getWinner(gameState);
          if (winnerNow) {
            winner = winnerNow;
            moveLog = moveLog.concat(`Player ${winnerNow} wins`);
            phase = "GAME_OVER";
            lastThrow = null;
            break;
          }

          currentPlayer = otherPlayer(currentPlayer);
          phase = "AWAIT_THROW";
          lastThrow = null;
        }
      }

      iterations += 1;
    }

    if (phase !== "GAME_OVER" && iterations >= maxPlies) {
      phase = "GAME_OVER";
      winner = "DRAW";
      moveLog = moveLog.concat("Draw by turn cap");
    }

    set({
      gameState,
      currentPlayer,
      phase,
      lastThrow,
      selectedPieceId: null,
      legalMoves: [],
      moveLog,
      lastMove,
      winner,
      mode,
      agents,
      speed,
    });
  },
}));
