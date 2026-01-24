type StickThrowPanelProps = {
  canThrow: boolean;
  lastThrow: number | null;
  probabilities: Array<{ value: number; p: number }>;
  onThrow: () => void;
};

function StickThrowPanel({
  canThrow,
  lastThrow,
  probabilities,
  onThrow,
}: StickThrowPanelProps) {
  return (
    <section className="panel throw-panel">
      <div className="panel-title">Sticks</div>
      <div className="throw-row">
        <div>
          <div className="form-label">Last throw</div>
          <div className="throw-value">{lastThrow ?? "-"}</div>
        </div>
        <button
          type="button"
          className="button button--primary"
          onClick={onThrow}
          disabled={!canThrow}
        >
          Throw sticks
        </button>
      </div>
      <div className="throw-probabilities">
        {probabilities.map((entry) => (
          <div key={entry.value} className="throw-probability">
            <span>#{entry.value}</span>
            <span>{Math.round(entry.p * 100)}%</span>
          </div>
        ))}
      </div>
    </section>
  );
}

export default StickThrowPanel;
