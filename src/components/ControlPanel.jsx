import { LIMITS } from "../logic/simulation";
import "../styles/controls.css";

function Slider({ label, value, min, max, onChange }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <span>{value}</span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

export default function ControlPanel({
  config,
  onConfig,
  speed,
  onSpeed,
  status,
  onToggleRun,
  onStep,
  onRestart,
  onNewMap,
  nightVision,
  onToggleVision,
}) {
  return (
    <div className="controls">
      <div className="control-bar">
        <button onClick={onToggleRun} disabled={status === "complete"}>
          {status === "paused" ? "RESUME" : "PAUSE"}
        </button>
        <button onClick={onStep} disabled={status !== "paused"}>
          STEP
        </button>
        <button onClick={onRestart}>RESTART</button>
        <button onClick={onNewMap}>NEW MAP</button>
        <button
          className="wide"
          onClick={onToggleVision}
          aria-pressed={nightVision}
        >
          NIGHT VISION
        </button>
      </div>

      <Slider label="SPEED" value={speed} min={1} max={8} onChange={onSpeed} />
      <Slider
        label="DRONES"
        value={config.drones}
        {...LIMITS.drones}
        onChange={(drones) => onConfig({ drones })}
      />
      <Slider
        label="VICTIMS"
        value={config.victims}
        {...LIMITS.victims}
        onChange={(victims) => onConfig({ victims })}
      />
      <Slider
        label="OBSTACLES"
        value={config.obstacles}
        {...LIMITS.obstacles}
        onChange={(obstacles) => onConfig({ obstacles })}
      />
    </div>
  );
}
