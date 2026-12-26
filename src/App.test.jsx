import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import App from "./App";

it("la interfaz se renderiza con una misión nueva", () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain("TACTICAL UAV RESCUE SYSTEM");
  expect(html).toContain("UAV-3");
  expect(html).toContain("IN PROGRESS");
});
