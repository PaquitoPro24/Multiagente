import { memo } from "react";
import { OBSTACLE } from "../logic/pathfinding";
import { createRng } from "../logic/rng";

const STREET = 0.07; // retranqueo de la fachada en los lados que dan a la calle
const PARAPET = 0.11;
const points = (list) => list.map((p) => p.join(",")).join(" ");

// Agrupa las celdas contiguas en manzanas de la misma altura; algunas celdas
// sueltas se han derrumbado. Todo sale de la semilla: un mapa siempre se dibuja
// igual.
function planCity(grid, seed) {
  const rng = createRng(seed);
  const cells = new Map();
  grid.forEach((row, y) =>
    row.forEach((cell, x) => {
      if (cell !== OBSTACLE) return;
      cells.set(`${x},${y}`, { x, y, collapsed: rng() < 0.14, detail: rng() });
    })
  );

  const standing = (x, y) => {
    const cell = cells.get(`${x},${y}`);
    return cell && !cell.collapsed ? cell : null;
  };

  for (const cell of cells.values()) {
    if (cell.collapsed) {
      cell.slabs = Array.from({ length: 7 }, () => ({
        x: (rng() - 0.5) * 0.52,
        y: (rng() - 0.5) * 0.44,
        w: 0.2 + rng() * 0.2,
        h: 0.12 + rng() * 0.14,
        turn: Math.round(rng() * 180),
      })).sort((a, b) => a.y - b.y);
      continue;
    }
    cell.n = standing(cell.x, cell.y - 1);
    cell.s = standing(cell.x, cell.y + 1);
    cell.w = standing(cell.x - 1, cell.y);
    cell.e = standing(cell.x + 1, cell.y);
    if (cell.height) continue;

    const height = 0.2 + rng() * 0.22;
    const block = [cell];
    while (block.length > 0) {
      const { x, y } = block.pop();
      const current = standing(x, y);
      if (!current || current.height) continue;
      current.height = height;
      block.push({ x: x + 1, y }, { x: x - 1, y }, { x, y: y + 1 }, { x, y: y - 1 });
    }
  }
  return [...cells.values()];
}

// Planta de la celda: llega hasta el borde donde hay otro edificio al lado.
const footprint = ({ x, y, n, s, w, e }, inset = STREET) => ({
  x0: x + (w ? 0 : inset),
  x1: x + 1 - (e ? 0 : inset),
  y0: y + (n ? 0 : inset),
  y1: y + 1 - (s ? 0 : inset),
});

function Shadow(cell) {
  const { x0, x1, y0, y1 } = footprint(cell);
  const dx = cell.height * 0.75;
  const dy = cell.height * 0.4;
  return (
    <polygon
      points={points([
        [x1, y0],
        [x1 + dx, y0 + dy],
        [x1 + dx, y1 + dy],
        [x0 + dx, y1 + dy],
        [x0, y1],
      ])}
    />
  );
}

function RoofDetail({ x, y, detail }) {
  const cx = x + 0.5;
  const cy = y + 0.5;
  if (detail < 0.22) {
    return (
      <>
        <rect className="wall" x={cx - 0.18} y={cy - 0.02} width="0.3" height="0.13" />
        <rect className="hut" x={cx - 0.18} y={cy - 0.19} width="0.3" height="0.17" />
      </>
    );
  }
  if (detail < 0.4) {
    return (
      <path
        className="lines"
        d={`M${cx - 0.2} ${cy - 0.14}h.4M${cx - 0.2} ${cy}h.4M${cx - 0.2} ${cy + 0.14}h.4`}
      />
    );
  }
  if (detail < 0.55) return <circle className="lines" cx={cx} cy={cy} r="0.15" />;
  return null;
}

function Building(cell) {
  const { height: h, n, s, w, e } = cell;
  const { x0, x1, y0, y1 } = footprint(cell);
  const p = footprint(cell, STREET + PARAPET);
  return (
    <g>
      {!s && <rect className="wall" x={x0} y={y1 - h - 0.01} width={x1 - x0} height={h + 0.01} />}
      <g transform={`translate(0 ${-h})`}>
        <rect className="roof" x={x0} y={y0} width={x1 - x0} height={y1 - y0 + 0.005} />
        <path
          className="lines"
          d={[
            !n && `M${p.x0} ${p.y0}H${p.x1}`,
            !s && `M${p.x0} ${p.y1}H${p.x1}`,
            !w && `M${p.x0} ${p.y0}V${p.y1}`,
            !e && `M${p.x1} ${p.y0}V${p.y1}`,
          ]
            .filter(Boolean)
            .join("")}
        />
        <RoofDetail {...cell} />
      </g>
    </g>
  );
}

function Rubble({ x, y, slabs }) {
  return (
    <g transform={`translate(${x + 0.5} ${y + 0.5})`}>
      <ellipse className="dust" rx="0.47" ry="0.42" />
      {slabs.map((slab, i) => {
        const shape = { x: -slab.w / 2, y: -slab.h / 2, width: slab.w, height: slab.h };
        return (
          <g key={i} transform={`translate(${slab.x} ${slab.y})`}>
            <rect className="wall" {...shape} transform={`translate(0 .06) rotate(${slab.turn})`} />
            <rect
              className={i % 3 === 0 ? "slab" : "roof"}
              {...shape}
              transform={`rotate(${slab.turn})`}
            />
          </g>
        );
      })}
    </g>
  );
}

// La ciudad no cambia durante la misión: `memo` evita redibujarla en cada tick.
export default memo(function City({ grid, seed }) {
  const cells = planCity(grid, seed);
  return (
    <g className="city">
      <g className="shadow">
        {cells.map((c) => !c.collapsed && <Shadow key={`${c.x},${c.y}`} {...c} />)}
      </g>
      {cells.map((c) =>
        c.collapsed ? (
          <Rubble key={`${c.x},${c.y}`} {...c} />
        ) : (
          <Building key={`${c.x},${c.y}`} {...c} />
        )
      )}
    </g>
  );
});
