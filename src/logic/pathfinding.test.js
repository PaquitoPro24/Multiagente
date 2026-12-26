import { describe, expect, it } from "vitest";
import { distanceField, findPath } from "./pathfinding";

const parse = (...rows) => rows.map((row) => [...row]);

describe("findPath", () => {
  it("rodea los obstáculos por el camino más corto", () => {
    const grid = parse(
      "...", //
      "##.",
      "..."
    );
    const path = findPath(grid, { x: 0, y: 0 }, { x: 0, y: 2 });
    expect(path.map((p) => `${p.x}${p.y}`)).toEqual([
      "00", "10", "20", "21", "22", "12", "02",
    ]);
  });

  it("devuelve [] si el objetivo está aislado", () => {
    const grid = parse(".#.");
    expect(findPath(grid, { x: 0, y: 0 }, { x: 2, y: 0 })).toEqual([]);
  });
});

describe("distanceField", () => {
  it("da la distancia real, no la de Manhattan", () => {
    const grid = parse(
      "...", //
      "##.",
      "..."
    );
    expect(distanceField(grid, { x: 0, y: 2 })).toEqual([
      [6, 5, 4],
      [Infinity, Infinity, 3],
      [0, 1, 2],
    ]);
  });
});
