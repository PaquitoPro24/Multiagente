import { expect, it } from "vitest";
import { axisEnd, flightSpans } from "./timeline";

it("agrupa estados consecutivos y omite el tiempo en la base", () => {
  const track = ["idle", "en-route", "en-route", "returning", "idle", "en-route"];
  expect(flightSpans(track)).toEqual([
    { status: "en-route", from: 1, to: 3 },
    { status: "returning", from: 3, to: 4 },
    { status: "en-route", from: 5, to: 6 },
  ]);
});

it("el eje crece a saltos", () => {
  expect([0, 40, 41, 60, 61].map(axisEnd)).toEqual([40, 40, 60, 60, 80]);
});
