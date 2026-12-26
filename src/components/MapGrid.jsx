import { OBSTACLE, findPath, samePos } from "../logic/pathfinding";
import "../styles/map.css";

const icon = (name) => `${import.meta.env.BASE_URL}icons/${name}.svg`;

const STATUS_LABEL = {
  running: "IN PROGRESS",
  paused: "PAUSED",
  complete: "MISSION COMPLETE",
};

// El mapa es un SVG en el que cada celda mide 1×1 unidades.
export default function MapGrid({ mission, status, tickMs }) {
  const { grid, base, drones, victims } = mission;
  const width = grid[0].length;
  const height = grid.length;
  const parked = drones.filter((d) => samePos(d, base)).length;
  const rescued = victims.filter((v) => v.rescued).length;

  return (
    <div className="map-container">
      <div className="map-header">
        <span className={`map-status ${status}`} role="status">
          {STATUS_LABEL[status]}
        </span>
        <ul className="map-legend">
          <li className="drone">Drone</li>
          <li className="victim">Victim</li>
          <li className="base">Base</li>
          <li className="obstacle">Obstacle</li>
        </ul>
      </div>

      <div className="map-view">
        <svg
          viewBox={`0 0 ${width} ${height}`}
          role="img"
          aria-label={`Disaster map: ${rescued} of ${victims.length} victims rescued`}
          style={{ "--tick": `${tickMs}ms` }}
        >
          {grid.map((row, y) =>
            row.map((cell, x) => (
              <rect
                key={`${x},${y}`}
                className={cell === OBSTACLE ? "cell obstacle" : "cell"}
                x={x + 0.06}
                y={y + 0.06}
                width="0.88"
                height="0.88"
                rx="0.13"
              />
            ))
          )}

          <g transform={`translate(${base.x} ${base.y})`}>
            <rect className="base" x="0.06" y="0.06" width="0.88" height="0.88" rx="0.13" />
            {parked > 0 && (
              <text className="base-count" x="0.5" y="0.68">
                {parked}
              </text>
            )}
          </g>

          {drones.map((drone) => {
            const target = victims.find((v) => v.id === drone.targetId);
            if (!target) return null;
            const points = findPath(grid, drone, target)
              .map((p) => `${p.x + 0.5},${p.y + 0.5}`)
              .join(" ");
            return <polyline key={drone.id} className="route" points={points} />;
          })}

          {victims.map((victim) =>
            victim.rescued ? (
              <text
                key={victim.id}
                className="rescued"
                x={victim.x + 0.5}
                y={victim.y + 0.68}
              >
                ✓
              </text>
            ) : (
              <image
                key={victim.id}
                className="victim"
                href={icon("victim")}
                x={victim.x + 0.05}
                y={victim.y + 0.05}
                width="0.9"
                height="0.9"
              />
            )
          )}

          {drones.map((drone) => (
            <g
              key={drone.id}
              className={samePos(drone, base) ? "drone parked" : "drone"}
              style={{ transform: `translate(${drone.x}px, ${drone.y}px)` }}
            >
              <image href={icon("drone")} width="1" height="1" />
              <text x="0.86" y="0.34">
                {drone.id}
              </text>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}
