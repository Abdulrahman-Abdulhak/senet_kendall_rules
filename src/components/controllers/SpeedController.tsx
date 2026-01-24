type SpeedControllerProps = {
  framesPerStep: number;
  isAutoplay: boolean;
  onFramesPerStepChange: (value: number) => void;
  onToggleAutoplay: () => void;
  onStep: () => void;
  onFinish: () => void;
};

function SpeedController({
  framesPerStep,
  isAutoplay,
  onFramesPerStepChange,
  onToggleAutoplay,
  onStep,
  onFinish,
}: SpeedControllerProps) {
  return (
    <section className="panel">
      <div className="panel-title">Playback</div>
      <div className="speed-header">
        <div>
          <div className="form-label">Frames per step</div>
          <div className="speed-value">{framesPerStep}</div>
        </div>
        <span className="speed-badge">1-120</span>
      </div>
      <input
        className="speed-range"
        type="range"
        min={1}
        max={120}
        value={framesPerStep}
        onChange={(event) => onFramesPerStepChange(Number(event.target.value))}
      />
      <div className="speed-actions">
        <button
          type="button"
          className="button button--primary"
          onClick={onToggleAutoplay}
        >
          {isAutoplay ? "Pause" : "Play"}
        </button>
        <button type="button" className="button" onClick={onStep}>
          Step
        </button>
        <button type="button" className="button" onClick={onFinish}>
          Finish Game
        </button>
      </div>
    </section>
  );
}

export default SpeedController;
