import { LIMITS } from "../logic/simulation";
import Slider from "./Slider";

export default function Scenario({ config, night, onConfig, onNewMap, onToggleNight }) {
  return (
    <div className="scenario">
      <Slider
        label="Drones"
        value={config.drones}
        {...LIMITS.drones}
        onChange={(drones) => onConfig({ drones })}
      />
      <Slider
        label="People"
        value={config.victims}
        {...LIMITS.victims}
        onChange={(victims) => onConfig({ victims })}
      />
      <Slider
        label="Buildings"
        value={config.obstacles}
        {...LIMITS.obstacles}
        onChange={(obstacles) => onConfig({ obstacles })}
      />
      <div className="actions">
        <button onClick={onNewMap}>New map</button>
        <button role="switch" aria-checked={night} className="switch" onClick={onToggleNight}>
          Night
        </button>
      </div>
    </div>
  );
}
