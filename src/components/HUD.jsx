import { droneStatus } from "../logic/simulation";
import "../styles/hud.css";

const STATUS_LABEL = { idle: "AT BASE", returning: "RETURNING" };

export default function HUD({ mission }) {
  const { victims, drones, tick, seed } = mission;
  const remaining = victims.filter((v) => !v.rescued).length;
  const distance = drones.reduce((total, d) => total + d.distance, 0);

  return (
    <div className="hud">
      <h2>MISSION STATUS</h2>
      <dl>
        <dt>Victims remaining</dt>
        <dd>
          {remaining}/{victims.length}
        </dd>
        <dt>Elapsed ticks</dt>
        <dd>{tick}</dd>
        <dt>Cells flown</dt>
        <dd>{distance}</dd>
        <dt>Map seed</dt>
        <dd>{seed}</dd>
      </dl>

      <h2>FLEET</h2>
      <ul>
        {drones.map((drone) => {
          const status = droneStatus(mission, drone);
          return (
            <li key={drone.id} className={status}>
              <span>UAV-{drone.id}</span>
              <span>{STATUS_LABEL[status] ?? `TO V${drone.targetId}`}</span>
              <span title="Victims rescued">✚{drone.rescues}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
