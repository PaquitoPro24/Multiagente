// Motor de la misión. Son funciones puras: `createMission` genera el estado
// inicial y `stepMission` devuelve el siguiente sin modificar el anterior.
//
// En cada tick:
//   1. Subasta: los drones libres pujan por las víctimas sin asignar.
//   2. Movimiento: cada dron avanza una celda, sin compartirla con otro.
//   3. Rescate: un dron sobre una víctima la rescata.
// Cuando no quedan víctimas sin asignar, los drones libres vuelven a la base.

import {
  OBSTACLE,
  closerCells,
  distanceField,
  samePos,
} from "./pathfinding";
import { createRng, shuffle } from "./rng";

export const EMPTY = ".";
export const BASE = "B";
export { OBSTACLE };

export const DEFAULT_CONFIG = {
  width: 20,
  height: 15,
  drones: 3,
  victims: 5,
  obstacles: 60,
};

export const LIMITS = {
  drones: { min: 1, max: 8 },
  victims: { min: 1, max: 20 },
  obstacles: { min: 0, max: 100 },
};

const cellKey = ({ x, y }) => `${x},${y}`;

// ---------------------------------------------------------------- Generación

// ¿Siguen conectadas todas las celdas libres si se bloquea `cell`?
function staysConnected(grid, base, cell, freeCells) {
  grid[cell.y][cell.x] = OBSTACLE;
  const reached = distanceField(grid, base)
    .flat()
    .filter((d) => d !== Infinity).length;
  grid[cell.y][cell.x] = EMPTY;
  return reached === freeCells - 1;
}

export function createMission(seed, config = {}) {
  const { width, height, drones, victims, obstacles } = {
    ...DEFAULT_CONFIG,
    ...config,
  };
  const rng = createRng(seed);
  const base = { x: 0, y: 0 };
  const grid = Array.from({ length: height }, () => Array(width).fill(EMPTY));
  grid[base.y][base.x] = BASE;

  const cells = shuffle(
    grid
      .flatMap((row, y) => row.map((_, x) => ({ x, y })))
      .filter((c) => !samePos(c, base)),
    rng
  );

  // Solo se colocan obstáculos que no aíslen ninguna zona, de modo que toda
  // víctima es alcanzable desde la base.
  let placed = 0;
  const free = [];
  for (const cell of cells) {
    if (
      placed < obstacles &&
      staysConnected(grid, base, cell, width * height - placed)
    ) {
      grid[cell.y][cell.x] = OBSTACLE;
      placed++;
    } else {
      free.push(cell);
    }
  }

  return {
    seed,
    tick: 0,
    complete: false,
    grid,
    base,
    victims: shuffle(free, rng)
      .slice(0, victims)
      .map((pos, i) => ({ id: i + 1, ...pos, rescued: false, rescuedBy: null })),
    drones: Array.from({ length: drones }, (_, i) => ({
      id: i + 1,
      ...base,
      from: base, // celda en la que empezó el tick
      targetId: null,
      rescues: 0,
      distance: 0,
      track: [], // estado del dron al final de cada tick
    })),
    log: [],
  };
}

// ------------------------------------------------------------------ Subasta

// Cada dron libre puja con su distancia real a cada víctima sin asignar. Gana
// la puja más baja de todas, y se repite hasta agotar drones o víctimas.
function runAuction(drones, victims, fields, report) {
  const taken = new Set(drones.map((d) => d.targetId));
  const open = new Set(victims.filter((v) => !v.rescued && !taken.has(v.id)));
  const bidders = new Set(drones.filter((d) => d.targetId === null));

  while (open.size > 0 && bidders.size > 0) {
    let best = null;
    for (const drone of bidders) {
      for (const victim of open) {
        const cost = fields.get(victim.id)[drone.y][drone.x];
        if (!best || cost < best.cost) best = { drone, victim, cost };
      }
    }
    best.drone.targetId = best.victim.id;
    bidders.delete(best.drone);
    open.delete(best.victim);
    report("assign", {
      drone: best.drone.id,
      victim: best.victim.id,
      cost: best.cost,
    });
  }
}

// --------------------------------------------------------------- Movimiento

// Mueve todos los drones a la vez. En una celda solo cabe un dron, salvo en la
// base. Si dos drones se encuentran de frente intercambian objetivos: cada uno
// ya está en el camino del otro, así que la distancia total baja y no hay
// bloqueos, ni siquiera en un pasillo de una celda de ancho.
function moveDrones(state, drones, fieldOf, report) {
  const { grid, base } = state;
  const inBase = (pos) => samePos(pos, base);

  const occupant = new Map(
    drones.filter((d) => !inBase(d)).map((d) => [cellKey(d), d])
  );
  const wanted = new Map(
    drones.map((d) => {
      const options = closerCells(grid, fieldOf(d), d);
      const clear = options.find((c) => !occupant.has(cellKey(c)));
      return [d, clear ?? options[0] ?? null];
    })
  );

  const claimed = new Set();
  const moves = new Map(); // dron -> celda nueva, o null si espera
  const pending = new Set();

  // Decide si `drone` puede avanzar, resolviendo antes al que le estorba.
  function resolve(drone) {
    if (moves.has(drone)) return;
    pending.add(drone);

    const cell = wanted.get(drone);
    let canMove = cell !== null;
    if (canMove && !inBase(cell)) {
      const blocker = occupant.get(cellKey(cell));
      if (blocker && pending.has(blocker)) {
        // Ciclo. Con tres o más drones, todos rotan a la vez; con dos es un
        // choque frontal.
        const headOn = samePos(wanted.get(blocker), drone);
        if (headOn) {
          [drone.targetId, blocker.targetId] = [blocker.targetId, drone.targetId];
          report("swap", { drones: [blocker.id, drone.id] });
          canMove = false;
        }
      } else if (blocker) {
        resolve(blocker);
        canMove = moves.get(blocker) !== null;
      }
      canMove = canMove && !claimed.has(cellKey(cell));
      if (canMove) claimed.add(cellKey(cell));
    }

    moves.set(drone, canMove ? cell : null);
    pending.delete(drone);
  }

  drones.forEach(resolve);
  for (const [drone, cell] of moves) {
    drone.from = { x: drone.x, y: drone.y };
    if (!cell) continue;
    drone.x = cell.x;
    drone.y = cell.y;
    drone.distance++;
  }
}

// ------------------------------------------------------------------- Rescate

function rescueVictims(drones, victims, report) {
  for (const drone of drones) {
    const victim = victims.find((v) => !v.rescued && samePos(v, drone));
    if (!victim) continue;

    victim.rescued = true;
    victim.rescuedBy = drone.id;
    drone.rescues++;
    report("rescue", { drone: drone.id, victim: victim.id });

    // Puede ser una víctima de paso: quien la tuviera asignada queda libre.
    for (const d of drones) {
      if (d.targetId === victim.id) d.targetId = null;
    }
  }
}

// --------------------------------------------------------------------- Tick

export function stepMission(state) {
  if (state.complete) return state;

  const tick = state.tick + 1;
  const drones = state.drones.map((d) => ({ ...d }));
  const victims = state.victims.map((v) => ({ ...v }));
  const events = [];
  const report = (type, data) =>
    events.push({ id: `${tick}-${events.length}`, tick, type, ...data });

  const baseField = distanceField(state.grid, state.base);
  const fields = new Map(
    victims
      .filter((v) => !v.rescued)
      .map((v) => [v.id, distanceField(state.grid, v)])
  );
  const fieldOf = (drone) => fields.get(drone.targetId) ?? baseField;

  runAuction(drones, victims, fields, report);
  moveDrones(state, drones, fieldOf, report);
  rescueVictims(drones, victims, report);

  const complete =
    victims.every((v) => v.rescued) &&
    drones.every((d) => samePos(d, state.base));
  if (complete) report("complete");

  return {
    ...state,
    tick,
    complete,
    drones: drones.map((d) => ({
      ...d,
      track: [...d.track, droneStatus(state, d)],
    })),
    victims,
    log: [...state.log, ...events],
  };
}

export function droneStatus(state, drone) {
  if (drone.targetId !== null) return "en-route";
  return samePos(drone, state.base) ? "idle" : "returning";
}
