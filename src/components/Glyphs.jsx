// Dibujos compartidos por el mapa y los paneles. Miden 1 unidad = 1 celda y
// están centrados en el origen; el color llega por `color` (currentColor).

const ROTORS = [
  [-0.31, -0.25],
  [0.31, -0.25],
  [-0.31, 0.25],
  [0.31, 0.25],
];

export const agentColor = (id) => ({ color: `var(--agent-${id})` });

export function DroneGlyph({ id }) {
  return (
    <>
      <path className="drone-arms" d="M-.31-.25.31.25M.31-.25-.31.25" />
      {ROTORS.map(([x, y]) => (
        <circle key={`${x}${y}`} className="drone-rotor" cx={x} cy={y} r="0.17" />
      ))}
      <circle className="drone-body" r="0.27" />
      <text className="drone-number" y="0.125">
        {id}
      </text>
    </>
  );
}

// Brazos en Y: la señal internacional de "necesito ayuda" hacia una aeronave.
const FIGURE = "M-.23-.36 0-.06.23-.36M0-.06V.14M-.13.42 0 .14.13.42";

export function PersonGlyph() {
  return (
    <>
      <ellipse className="person-ring" cy="0.4" rx="0.36" ry="0.16" />
      <g className="person-halo">
        <path d={FIGURE} />
        <circle cy="-0.29" r="0.1" />
      </g>
      <g className="person-figure">
        <path d={FIGURE} />
        <circle cy="-0.29" r="0.1" />
      </g>
    </>
  );
}

// Versiones sueltas para usar dentro de un texto o una lista.
export function DroneBadge({ id }) {
  return (
    <svg className="badge" viewBox="-.5 -.45 1 .9" style={agentColor(id)} aria-hidden="true">
      <DroneGlyph id={id} />
    </svg>
  );
}

export function PersonBadge({ claimedBy }) {
  return (
    <svg
      className="badge person"
      viewBox="-.45 -.5 .9 1.1"
      style={claimedBy && agentColor(claimedBy)}
      aria-hidden="true"
    >
      <PersonGlyph />
    </svg>
  );
}
