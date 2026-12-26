import { describe, expect, it } from "vitest";
import { distanceField, samePos } from "./pathfinding";
import {
  BASE,
  LIMITS,
  OBSTACLE,
  createMission,
  droneStatus,
  stepMission,
} from "./simulation";

const SEEDS = Array.from({ length: 30 }, (_, i) => i);
const CONFIGS = {
  "por defecto": {},
  "un dron": { drones: 1 },
  "más drones que víctimas": { drones: 8, victims: 2 },
  "todo al máximo": {
    drones: LIMITS.drones.max,
    victims: LIMITS.victims.max,
    obstacles: LIMITS.obstacles.max,
  },
};

function deepFreeze(value) {
  if (value && typeof value === "object") {
    Object.values(value).forEach(deepFreeze);
    Object.freeze(value);
  }
  return value;
}

describe("createMission", () => {
  it("la misma semilla genera la misma misión", () => {
    expect(createMission(42)).toEqual(createMission(42));
    expect(createMission(42)).not.toEqual(createMission(43));
  });

  it.each(Object.entries(CONFIGS))(
    "coloca todo lo pedido y nada queda aislado: %s",
    (_, config) => {
      for (const seed of SEEDS) {
        const m = createMission(seed, config);
        const expected = { drones: 3, victims: 5, obstacles: 60, ...config };
        const cells = m.grid.flat();
        expect(m.drones).toHaveLength(expected.drones);
        expect(m.victims).toHaveLength(expected.victims);
        expect(cells.filter((c) => c === OBSTACLE)).toHaveLength(
          expected.obstacles
        );

        const reachable = distanceField(m.grid, m.base)
          .flat()
          .filter((d) => d !== Infinity);
        expect(reachable).toHaveLength(cells.length - expected.obstacles);
        for (const v of m.victims) expect(m.grid[v.y][v.x]).not.toBe(OBSTACLE);
        expect(new Set(m.victims.map((v) => `${v.x},${v.y}`)).size).toBe(
          expected.victims
        );
      }
    }
  );
});

// Reglas que debe cumplir el paso de `prev` a `next`; devuelve las que falla.
function brokenRules(prev, next) {
  const broken = [];
  const targets = next.drones.map((d) => d.targetId).filter((id) => id !== null);
  if (new Set(targets).size !== targets.length) broken.push("objetivo repetido");

  next.drones.forEach((d, i) => {
    const before = prev.drones[i];
    const moved = Math.abs(d.x - before.x) + Math.abs(d.y - before.y);
    if (moved > 1) broken.push(`UAV-${d.id} salta ${moved} celdas`);
    if (next.grid[d.y][d.x] === OBSTACLE) broken.push(`UAV-${d.id} choca`);

    for (let j = i + 1; j < next.drones.length; j++) {
      const other = next.drones[j];
      if (samePos(d, next.base) || samePos(other, next.base)) continue;
      if (samePos(d, other)) broken.push(`UAV-${d.id} y ${other.id} se solapan`);
      if (moved && samePos(d, prev.drones[j]) && samePos(other, before)) {
        broken.push(`UAV-${d.id} y ${other.id} se cruzan`);
      }
    }
  });
  return broken;
}

// Misión hecha a mano, para provocar situaciones concretas.
const scenario = (grid, victims, drones) => ({
  tick: 0,
  complete: false,
  grid,
  base: { x: 0, y: 0 },
  victims: victims.map(([x, y], i) => ({ id: i + 1, x, y, rescued: false })),
  drones: drones.map(([x, y, targetId], i) => ({
    id: i + 1,
    x,
    y,
    targetId,
    rescues: 0,
    distance: 0,
    track: [],
  })),
  log: [],
});

describe("stepMission", () => {
  it.each(Object.entries(CONFIGS))(
    "respeta las reglas en cada tick y siempre termina: %s",
    (_, config) => {
      for (const seed of SEEDS) {
        let state = deepFreeze(createMission(seed, config));
        const broken = [];
        while (!state.complete && state.tick < 2000) {
          // El estado está congelado: si stepMission lo modificara, fallaría.
          const next = deepFreeze(stepMission(state));
          broken.push(...brokenRules(state, next));
          state = next;
        }

        expect(broken, `semilla ${seed}`).toEqual([]);
        expect(state.complete, `semilla ${seed} no termina`).toBe(true);
        expect(state.victims.every((v) => v.rescued)).toBe(true);
        expect(state.drones.every((d) => droneStatus(state, d) === "idle")).toBe(
          true
        );
        for (const d of state.drones) {
          expect(d.track).toHaveLength(state.tick);
          expect(state.victims.filter((v) => v.rescuedBy === d.id)).toHaveLength(
            d.rescues
          );
        }
      }
    }
  );

  it("dos drones de frente en un pasillo intercambian objetivos", () => {
    let state = scenario(
      [[BASE, ".", ".", ".", ".", "."]],
      [[5, 0], [1, 0]],
      [[2, 0, 1], [3, 0, 2]]
    );

    state = stepMission(state);
    expect(state.drones.map((d) => d.targetId)).toEqual([2, 1]);
    expect(state.log.map((e) => e.type)).toEqual(["swap"]);

    while (!state.complete && state.tick < 50) state = stepMission(state);
    expect(state.complete).toBe(true);
  });

  it("cuatro drones que se bloquean en círculo rotan a la vez", () => {
    const state = scenario(
      [[BASE, ".", ".", "."], ...Array.from({ length: 3 }, () => [..."...."])],
      [[3, 1], [2, 3], [0, 2], [1, 0]],
      [[1, 1, 1], [2, 1, 2], [2, 2, 3], [1, 2, 4]]
    );
    const next = stepMission(state);
    expect(next.drones.map((d) => [d.x, d.y])).toEqual([
      [2, 1], [2, 2], [1, 2], [1, 1],
    ]);
  });

  it("una misión terminada no cambia", () => {
    let state = createMission(1);
    while (!state.complete) state = stepMission(state);
    expect(stepMission(state)).toBe(state);
  });
});
