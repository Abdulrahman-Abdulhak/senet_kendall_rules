import { useEffect, useMemo } from "react";

import { Board, type BoardCell, type BoardPiece } from "../../components/board";
import {
  DetailsPanel,
  GameModeSelector,
  SpeedController,
  StickThrowPanel,
} from "../../components/controllers";
import { TOTAL_CELLS } from "../../engine/constants";
import { isSpecialSquare } from "../../engine/rules";
import { getStickThrowProbabilities } from "../../engine/stick-throw";
import type { AgentType } from "../../services/ai-player";
import { useGameStore } from "./gameStore";

const AGENT_OPTIONS: AgentType[] = [
  "HUMAN",
  "RANDOM",
  "EXPECTI_1",
  "EXPECTI_2",
];

const AI_AGENT_OPTIONS = AGENT_OPTIONS.filter((agent) => agent !== "HUMAN");

const AGENT_LABELS: Record<AgentType, string> = {
  HUMAN: "Human",
  RANDOM: "Random",
  EXPECTI_1: "Expectiminimax (Depth 1)",
  EXPECTI_2: "Expectiminimax (Depth 2)",
};

const PHASE_LABELS: Record<string, string> = {
  AWAIT_THROW: "Awaiting throw",
  AWAIT_MOVE: "Select move",
  GAME_OVER: "Game over",
};

function GameView() {
  const {
    gameState,
    currentPlayer,
    phase,
    lastThrow,
    selectedPieceId,
    legalMoves,
    mode,
    agents,
    speed,
    moveLog,
    lastMove,
    winner,
    resetGame,
    setMode,
    setAgent,
    setSpeed,
    setAutoplay,
    toggleAutoplay,
    throwSticks,
    selectPiece,
    playMove,
    stepAutoplay,
    finishGameInstant,
  } = useGameStore((state) => state);

  const isAiInvolved = mode !== "PVP";
  const lockPlayerA = mode === "PVP" || mode === "PVAI";
  const lockPlayerB = mode === "PVP";

  const availableAgentsA: AgentType[] =
    mode === "AIVAI" ? AI_AGENT_OPTIONS : ["HUMAN"];
  const availableAgentsB: AgentType[] =
    mode === "PVP" ? ["HUMAN"] : AI_AGENT_OPTIONS;

  const isHumanTurn = agents[currentPlayer] === "HUMAN";
  const canInteract =
    isHumanTurn && phase === "AWAIT_MOVE" && lastThrow && !winner;

  const legalTargets = useMemo(
    () => new Set(legalMoves.map((move) => move.to)),
    [legalMoves]
  );

  const selectedPiece = selectedPieceId
    ? gameState.getPieceById(selectedPieceId)
    : null;

  const boardCells: BoardCell[] = useMemo(() => {
    return Array.from({ length: TOTAL_CELLS }, (_, index) => {
      const id = index;
      const isSelected =
        selectedPiece &&
        typeof selectedPiece.position === "number" &&
        selectedPiece.position === id;

      return {
        id,
        isSpecial: isSpecialSquare(id),
        isSelected,
        isLegalTarget: legalTargets.has(id),
        isLastMove: lastMove?.to === id,
      };
    });
  }, [legalTargets, lastMove, selectedPiece]);

  const boardPieces: BoardPiece[] = useMemo(() => {
    return gameState.pieces
      .filter((piece) => typeof piece.position === "number")
      .map((piece) => ({
        id: piece.id,
        label: piece.id,
        player: piece.owner,
        cellId: piece.position as number,
        isSelected: piece.id === selectedPieceId,
      }));
  }, [gameState.pieces, selectedPieceId]);

  const stickProbabilities = useMemo(
    () => getStickThrowProbabilities(),
    []
  );

  useEffect(() => {
    if (!speed.autoplay) {
      return undefined;
    }

    let frame = 0;
    let rafId = 0;

    const loop = () => {
      frame += 1;
      if (frame >= speed.framesPerStep) {
        frame = 0;
        stepAutoplay();
      }
      rafId = requestAnimationFrame(loop);
    };

    rafId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(rafId);
  }, [speed.autoplay, speed.framesPerStep, stepAutoplay]);

  const handleCellClick = (cellId: number) => {
    if (!canInteract || !selectedPieceId) {
      return;
    }

    const move = legalMoves.find(
      (candidate) =>
        candidate.pieceId === selectedPieceId && candidate.to === cellId
    );

    if (move) {
      playMove(move);
    }
  };

  const handlePieceClick = (piece: BoardPiece) => {
    if (!canInteract || piece.player !== currentPlayer) {
      return;
    }

    selectPiece(piece.id);
  };

  const currentTurnLabel = currentPlayer === "A" ? "Player A" : "Player B";
  const phaseLabel = PHASE_LABELS[phase] ?? phase;
  const winnerLabel =
    winner === "DRAW"
      ? "Draw"
      : winner
      ? `Player ${winner}`
      : null;

  return (
    <div className="game-view">
      <header className="game-header">
        <div>
          <div className="eyebrow">Senet</div>
          <h1 className="game-title">Kendall Rules</h1>
          <p className="game-subtitle">
            Fully playable engine with Kendall-inspired rules and AI agents.
          </p>
        </div>
        <div className="status-chip">Live Engine</div>
      </header>

      <div className="game-layout">
        <section className="panel board-panel">
          <div className="panel-title">Board</div>
          <Board
            cells={boardCells}
            pieces={boardPieces}
            onCellClick={handleCellClick}
            onPieceClick={handlePieceClick}
          />
          <div className="board-note">
            {phase === "AWAIT_THROW"
              ? "Throw sticks to begin the turn."
              : "Select a piece and target square to move."}
          </div>
        </section>

        <aside className="controllers">
          <GameModeSelector
            mode={mode}
            playerAAgent={agents.A}
            playerBAgent={agents.B}
            availableAgentsA={availableAgentsA}
            availableAgentsB={availableAgentsB}
            lockPlayerA={lockPlayerA}
            lockPlayerB={lockPlayerB}
            onModeChange={setMode}
            onPlayerAAgentChange={(agent) => setAgent("A", agent)}
            onPlayerBAgentChange={(agent) => setAgent("B", agent)}
          />

          <StickThrowPanel
            canThrow={phase === "AWAIT_THROW" && isHumanTurn && !winner}
            lastThrow={lastThrow}
            probabilities={stickProbabilities}
            onThrow={throwSticks}
          />

          {isAiInvolved ? (
            <SpeedController
              framesPerStep={speed.framesPerStep}
              isAutoplay={speed.autoplay}
              onFramesPerStepChange={setSpeed}
              onToggleAutoplay={toggleAutoplay}
              onStep={stepAutoplay}
              onFinish={finishGameInstant}
            />
          ) : null}

          <section className="panel">
            <div className="panel-title">Actions</div>
            <div className="action-row">
              <button
                type="button"
                className="button"
                onClick={resetGame}
              >
                Reset game
              </button>
              {mode === "AIVAI" ? (
                <button
                  type="button"
                  className="button button--primary"
                  onClick={() => setAutoplay(true)}
                  disabled={speed.autoplay || Boolean(winner)}
                >
                  {speed.autoplay ? "Running" : "Start"}
                </button>
              ) : null}
            </div>
          </section>

          <DetailsPanel
            currentTurn={currentTurnLabel}
            currentPhase={phaseLabel}
            lastThrow={lastThrow}
            selectedPiece={selectedPieceId}
            possibleMoves={legalMoves.map((move) => move.to)}
            moveLog={moveLog}
            winner={winnerLabel}
            debug={{
              playerAAgent: AGENT_LABELS[agents.A],
              playerBAgent: AGENT_LABELS[agents.B],
              framesPerStep: speed.framesPerStep,
              autoplay: speed.autoplay,
            }}
          />
        </aside>
      </div>
    </div>
  );
}

export default GameView;
