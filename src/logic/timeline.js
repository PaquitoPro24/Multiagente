// Agrupa el historial de un dron en tramos de vuelo: [{ status, from, to }].
// `track[i]` es el estado durante el tick i → i + 1. En la base no hay tramo.
export function flightSpans(track) {
  const spans = [];
  track.forEach((status, i) => {
    const last = spans.at(-1);
    if (last?.status === status && last.to === i) last.to = i + 1;
    else if (status !== "idle") spans.push({ status, from: i, to: i + 1 });
  });
  return spans;
}

// Fin del eje: múltiplo de 20 que deja sitio a la misión, para que la escala no
// cambie en cada tick.
export const axisEnd = (tick) => Math.max(40, Math.ceil(tick / 20) * 20);
