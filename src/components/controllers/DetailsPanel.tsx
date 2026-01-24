type DetailsPanelProps = {
  currentTurn: "Player A" | "Player B";
  currentPhase: string;
  lastThrow: number | null;
  selectedPiece?: string | null;
  possibleMoves: number[];
  moveLog: string[];
  winner?: string | null;
  debug: {
    playerAAgent: string;
    playerBAgent: string;
    framesPerStep: number;
    autoplay: boolean;
  };
};

function DetailsPanel({
  currentTurn,
  currentPhase,
  lastThrow,
  selectedPiece,
  possibleMoves,
  moveLog,
  winner,
  debug,
}: DetailsPanelProps) {
  return (
    <section className="panel details-panel">
      <div className="panel-title">Details</div>
      <div className="details-grid">
        <div className="detail-item">
          <span className="detail-label">Current turn</span>
          <span className="detail-value">{currentTurn}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Phase</span>
          <span className="detail-value">{currentPhase}</span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Last stick throw</span>
          <span className="detail-value">
            {lastThrow ? lastThrow : "Not thrown"}
          </span>
        </div>
        <div className="detail-item">
          <span className="detail-label">Selected piece</span>
          <span className="detail-value">
            {selectedPiece ? selectedPiece : "None"}
          </span>
        </div>
        {winner ? (
          <div className="detail-item detail-item--winner">
            <span className="detail-label">Result</span>
            <span className="detail-value">{winner}</span>
          </div>
        ) : null}
      </div>

      <div className="detail-block">
        <div className="panel-subtitle">Possible moves</div>
        <div className="chip-row">
          {possibleMoves.length
            ? possibleMoves.map((move) => (
                <span key={move} className="chip">
                  {move}
                </span>
              ))
            : "No legal moves"}
        </div>
      </div>

      <div className="detail-block">
        <div className="panel-subtitle">Move log</div>
        <div className="move-log">
          {moveLog.map((entry, index) => (
            <div key={`${entry}-${index}`} className="move-log-item">
              {entry}
            </div>
          ))}
        </div>
      </div>

      <div className="detail-block">
        <div className="panel-subtitle">Debug</div>
        <div className="debug-grid">
          <div className="debug-item">
            <span className="detail-label">Agent A</span>
            <span className="detail-value">{debug.playerAAgent}</span>
          </div>
          <div className="debug-item">
            <span className="detail-label">Agent B</span>
            <span className="detail-value">{debug.playerBAgent}</span>
          </div>
          <div className="debug-item">
            <span className="detail-label">Frames per step</span>
            <span className="detail-value">{debug.framesPerStep}</span>
          </div>
          <div className="debug-item">
            <span className="detail-label">Autoplay</span>
            <span className="detail-value">
              {debug.autoplay ? "On" : "Off"}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default DetailsPanel;
