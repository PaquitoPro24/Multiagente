import { droneStatus } from "../logic/simulation";
import { axisEnd, flightSpans } from "../logic/timeline";
import { gridRef } from "../logic/wording";
import { DroneBadge, agentColor } from "./Glyphs";
import "../styles/flights.css";

function destination(mission, drone) {
  const status = droneStatus(mission, drone);
  if (status === "idle") return mission.tick === 0 ? "Ready" : "At base";
  if (status === "returning") return "To base";
  const person = mission.victims.find((v) => v.id === drone.targetId);
  return `To ${gridRef(person)}`;
}

// Una fila por dron y un eje común de pasos: quién hizo qué y cuándo.
export default function Flights({ mission }) {
  const { drones, victims, log, tick } = mission;
  const end = axisEnd(tick);
  const at = (t) => `${(t / end) * 100}%`;
  const refOf = (id) => gridRef(victims.find((v) => v.id === id));
  const labels = Array.from({ length: end / 20 + 1 }, (_, i) => i * 20);

  return (
    <section
      className="flights"
      aria-label="Flights"
      style={{ "--drones": drones.length }}
    >
      <ul>
        {drones.map((drone) => (
          <li key={drone.id}>
            <DroneBadge id={drone.id} />
            <span className="destination">
              <span className="sr-only">Drone {drone.id}: </span>
              {destination(mission, drone)}
            </span>
            <div className="lane" style={agentColor(drone.id)}>
              {flightSpans(drone.track).map((span) => (
                <span
                  key={span.from}
                  className={`span ${span.status}`}
                  style={{ left: at(span.from), width: at(span.to - span.from) }}
                />
              ))}
              {log
                .filter((e) => e.type === "rescue" && e.drone === drone.id)
                .map((e) => (
                  <span
                    key={e.id}
                    className="rescue"
                    style={{ left: at(e.tick) }}
                    title={`Step ${e.tick}: reached ${refOf(e.victim)}`}
                  />
                ))}
            </div>
          </li>
        ))}
      </ul>

      <div className="overlay" aria-hidden="true">
        {log
          .filter((e) => e.type === "swap")
          .map((e) => {
            const [first, last] = [...e.drones].sort((a, b) => a - b);
            return (
              <span
                key={e.id}
                className="swap"
                style={{ left: at(e.tick), "--first": first - 1, "--rows": last - first }}
                title={`Step ${e.tick}: drones ${first} and ${last} traded targets`}
              />
            );
          })}
        <span className="now" style={{ left: at(tick) }} />
      </div>

      <div className="axis" aria-hidden="true">
        {labels.map((t) => (
          <span key={t} style={{ left: at(t) }}>
            {t}
          </span>
        ))}
      </div>
      <p className="key">
        Dots are people reached and thin lines are flights to base. A vertical
        link means two drones traded targets.
      </p>
    </section>
  );
}
