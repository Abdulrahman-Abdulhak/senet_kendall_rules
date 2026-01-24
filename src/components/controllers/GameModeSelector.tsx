import type { ChangeEvent } from "react";

import type { AgentType } from "../../services/ai-player";
import type { GameMode } from "../../features/game/gameStore";

type GameModeSelectorProps = {
  mode: GameMode;
  playerAAgent: AgentType;
  playerBAgent: AgentType;
  availableAgentsA: AgentType[];
  availableAgentsB: AgentType[];
  lockPlayerA?: boolean;
  lockPlayerB?: boolean;
  onModeChange: (mode: GameMode) => void;
  onPlayerAAgentChange: (agent: AgentType) => void;
  onPlayerBAgentChange: (agent: AgentType) => void;
};

const MODE_OPTIONS: { value: GameMode; label: string }[] = [
  { value: "PVP", label: "Player vs Player" },
  { value: "PVAI", label: "Player vs AI" },
  { value: "AIVAI", label: "AI vs AI" },
];

const AGENT_LABELS: Record<AgentType, string> = {
  HUMAN: "Human",
  RANDOM: "Random",
  EXPECTI_1: "Expectiminimax (Depth 1)",
  EXPECTI_2: "Expectiminimax (Depth 2)",
};

function GameModeSelector({
  mode,
  playerAAgent,
  playerBAgent,
  availableAgentsA,
  availableAgentsB,
  lockPlayerA,
  lockPlayerB,
  onModeChange,
  onPlayerAAgentChange,
  onPlayerBAgentChange,
}: GameModeSelectorProps) {
  const handleModeChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onModeChange(event.target.value as GameMode);
  };

  const handlePlayerAChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onPlayerAAgentChange(event.target.value as AgentType);
  };

  const handlePlayerBChange = (event: ChangeEvent<HTMLSelectElement>) => {
    onPlayerBAgentChange(event.target.value as AgentType);
  };

  return (
    <section className="panel">
      <div className="panel-title">Match Setup</div>
      <div className="form-grid">
        <label className="form-field">
          <span className="form-label">Game mode</span>
          <select value={mode} onChange={handleModeChange}>
            {MODE_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>

        <label className="form-field">
          <span className="form-label">Player A agent</span>
          <select
            value={playerAAgent}
            onChange={handlePlayerAChange}
            disabled={lockPlayerA}
          >
            {availableAgentsA.map((agent) => (
              <option key={agent} value={agent}>
                {AGENT_LABELS[agent]}
              </option>
            ))}
          </select>
          {lockPlayerA ? (
            <span className="form-hint">Locked by mode</span>
          ) : null}
        </label>

        <label className="form-field">
          <span className="form-label">Player B agent</span>
          <select
            value={playerBAgent}
            onChange={handlePlayerBChange}
            disabled={lockPlayerB}
          >
            {availableAgentsB.map((agent) => (
              <option key={agent} value={agent}>
                {AGENT_LABELS[agent]}
              </option>
            ))}
          </select>
          {lockPlayerB ? (
            <span className="form-hint">Locked by mode</span>
          ) : null}
        </label>
      </div>
    </section>
  );
}

export default GameModeSelector;
