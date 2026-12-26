import { renderToStaticMarkup } from "react-dom/server";
import { expect, it } from "vitest";
import App from "./App";

it("la interfaz se renderiza con una misión nueva", () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain("Tactical UAV Rescue");
  expect(html).toContain("Five people waiting");
  expect(html.match(/class="lane"/g)).toHaveLength(3);
});
