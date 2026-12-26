import Slider from "./Slider";

export default function Playback({
  complete,
  running,
  speed,
  onToggleRun,
  onStep,
  onRestart,
  onSpeed,
}) {
  return (
    <div className="playback">
      <button className="primary" onClick={onToggleRun} disabled={complete}>
        {running ? "Pause" : "Resume"}
      </button>
      <button onClick={onStep} disabled={complete || running}>
        Step
      </button>
      <button onClick={onRestart}>Restart</button>
      <Slider label="Speed" value={speed} suffix="×" min={1} max={8} onChange={onSpeed} />
    </div>
  );
}
