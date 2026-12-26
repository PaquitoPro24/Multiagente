import { expect, it } from "vitest";
import { LIMITS, createMission, stepMission } from "./simulation";
import { gridRef, headline, situation } from "./wording";

it("nombra las celdas como en el mapa", () => {
  expect(gridRef({ x: 0, y: 0 })).toBe("A1");
  expect(gridRef({ x: 19, y: 14 })).toBe("T15");
});

it("cuenta la misión de principio a fin", () => {
  let mission = createMission(7, { drones: 2, victims: 3 });
  expect(headline(mission)).toBe("Three people waiting");
  expect(situation(mission)).toBe("No drone has been sent yet.");

  mission = stepMission(mission);
  expect(situation(mission)).toBe("2 have a drone on its way, 1 does not.");

  while (!mission.complete) mission = stepMission(mission);
  expect(headline(mission)).toBe("Everyone is safe");
  expect(situation(mission)).toMatch(/^Done in \d+ steps, with \d+ cells flown\.$/);
});

it("tiene palabra para el máximo de personas", () => {
  const mission = createMission(1, { victims: LIMITS.victims.max });
  expect(headline(mission)).toBe("Twenty people waiting");
});
