import { findPath, samePos } from "../logic/pathfinding";
import { LIMITS } from "../logic/simulation";
import { gridRef } from "../logic/wording";
import City from "./City";
import { DroneGlyph, PersonBadge, PersonGlyph, agentColor } from "./Glyphs";
import "../styles/map.css";

const LIFT = 0.25; // altura de vuelo sobre la calle
const APRON_X = -0.8; // columna de plazas de aparcamiento, junto a la base

// Rutas paralelas en vez de superpuestas, como las líneas de un plano de metro.
const lane = (id) => (((id * 3) % 8) - 3.5) * 0.045;

// Sale de la celda donde empezó el tick y se va recogiendo al ritmo del dron.
function Route({ grid, drone, target }) {
  const shift = lane(drone.id);
  const path = findPath(grid, drone, target);
  const flown = samePos(drone.from, drone) ? 0 : 1;
  if (flown) path.unshift(drone.from);
  return (
    <polyline
      className="route"
      style={{ ...agentColor(drone.id), "--length": path.length, "--flown": -flown }}
      points={path
        .map((p) => `${p.x + 0.5 + shift},${p.y + 0.5 - LIFT + shift}`)
        .join(" ")}
    />
  );
}

export default function CityMap({ mission, tickMs }) {
  const { grid, base, drones, victims, seed, tick } = mission;
  const width = grid[0].length;
  const height = grid.length;
  const claims = new Map(
    drones.filter((d) => d.targetId !== null).map((d) => [d.targetId, d])
  );
  const waiting = victims.filter((v) => !v.rescued);

  return (
    <figure className="map">
      <div className="map-frame">
        <svg
          viewBox={`-1.45 -1.15 ${width + 2.45} ${height + 1.45}`}
          role="img"
          aria-label={`City map. ${waiting.length} of ${victims.length} people still waiting.`}
          style={{ "--tick": `${tickMs}ms` }}
        >
          <defs>
            <radialGradient id="searchlight">
              <stop offset="0" stopColor="#fff1cf" stopOpacity="0.5" />
              <stop offset="1" stopColor="#fff1cf" stopOpacity="0" />
            </radialGradient>
            <pattern id="crossings" width="1" height="1" patternUnits="userSpaceOnUse">
              <path d="M0 0H.09M0 0V.09M1 0H.91M1 0V.09M0 1H.09M0 1V.91M1 1H.91M1 1V.91" />
            </pattern>
          </defs>

          <rect className="zone" width={width} height={height} />
          <rect width={width} height={height} fill="url(#crossings)" />
          <g className="coordinates">
            {grid[0].map((_, x) => (
              <text key={x} x={x + 0.5} y="-0.6">
                {gridRef({ x, y: 0 })[0]}
              </text>
            ))}
            {grid.map((_, y) => (
              <text key={y} x={width + 0.5} y={y + 0.65}>
                {y + 1}
              </text>
            ))}
          </g>

          <g className="apron">
            <rect x="-1.4" width="1.41" height={LIMITS.drones.max} />
            {Array.from({ length: LIMITS.drones.max }, (_, i) => (
              <circle key={i} cx={APRON_X} cy={i + 0.5} r="0.3" />
            ))}
          </g>

          <City grid={grid} seed={seed} />

          <g className="helipad" transform={`translate(${base.x + 0.5} ${base.y + 0.5})`}>
            <circle r="0.42" />
            <path d="M-.14-.19V.19M.14-.19V.19M-.14 0H.14" />
          </g>

          {victims
            .filter((v) => v.rescued)
            .map((v) => (
              <circle
                key={v.id}
                className="rescue-mark"
                style={agentColor(v.rescuedBy)}
                cx={v.x + 0.5}
                cy={v.y + 0.5}
                r="0.13"
              />
            ))}

          <g className="searchlights">
            {drones
              .filter((d) => !samePos(d, base))
              .map((d) => (
                <circle
                  key={d.id}
                  r="2"
                  fill="url(#searchlight)"
                  style={{ transform: `translate(${d.x + 0.5}px, ${d.y + 0.4}px)` }}
                />
              ))}
          </g>

          {drones.map((drone) => {
            const target = victims.find((v) => v.id === drone.targetId);
            return (
              target && (
                <Route key={`${drone.id}@${tick}`} grid={grid} drone={drone} target={target} />
              )
            );
          })}

          {waiting.map((v) => {
            const drone = claims.get(v.id);
            return (
              <g key={v.id} transform={`translate(${v.x + 0.5} ${v.y + 0.5})`}>
                <g className="person" style={drone && agentColor(drone.id)}>
                  <PersonGlyph />
                </g>
              </g>
            );
          })}

          {drones.map((drone) => {
            const parked = samePos(drone, base);
            const x = parked ? APRON_X : drone.x + 0.5;
            const y = parked ? drone.id - 0.5 : drone.y + 0.5;
            return (
              <g
                key={drone.id}
                className={parked ? "drone parked" : "drone"}
                style={{
                  ...agentColor(drone.id),
                  transform: `translate(${x}px, ${y}px)`,
                }}
              >
                <ellipse className="drone-shadow" cx="0.2" cy="0.12" rx="0.36" ry="0.27" />
                <g className="drone-airframe">
                  <DroneGlyph id={drone.id} />
                </g>
              </g>
            );
          })}
        </svg>
      </div>

      <figcaption>
        <PersonBadge /> has no drone yet. Whichever free drone has the shortest
        flight takes the call, and the person turns its colour:{" "}
        <PersonBadge claimedBy={1} />
      </figcaption>
    </figure>
  );
}
