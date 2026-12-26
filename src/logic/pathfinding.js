// Rutas en el grid mediante "campos de distancia": un único BFS desde el
// objetivo da la distancia real desde todas las celdas a la vez. Así, una sola
// búsqueda sirve para que todos los drones pujen por una víctima y para que el
// ganador vuele hasta ella (basta con bajar siempre a una celda más cercana).

export const OBSTACLE = "#";

const DIRS = [
  { x: 1, y: 0 },
  { x: 0, y: 1 },
  { x: -1, y: 0 },
  { x: 0, y: -1 },
];

export const samePos = (a, b) => a.x === b.x && a.y === b.y;

export function neighbors(grid, { x, y }) {
  return DIRS.map((d) => ({ x: x + d.x, y: y + d.y })).filter(
    (p) => grid[p.y]?.[p.x] !== undefined && grid[p.y][p.x] !== OBSTACLE
  );
}

// Matriz con los pasos que hay desde cada celda hasta `goal`.
// Las celdas sin camino (y los obstáculos) valen Infinity.
export function distanceField(grid, goal) {
  const field = grid.map((row) => row.map(() => Infinity));
  field[goal.y][goal.x] = 0;

  const queue = [goal];
  for (let i = 0; i < queue.length; i++) {
    const current = queue[i];
    for (const n of neighbors(grid, current)) {
      if (field[n.y][n.x] !== Infinity) continue;
      field[n.y][n.x] = field[current.y][current.x] + 1;
      queue.push(n);
    }
  }
  return field;
}

// Celdas vecinas que acercan un paso al objetivo del campo.
export function closerCells(grid, field, pos) {
  const here = field[pos.y][pos.x];
  return neighbors(grid, pos).filter((n) => field[n.y][n.x] < here);
}

// Ruta más corta de `start` a `goal`, ambos incluidos. [] si no hay camino.
export function findPath(grid, start, goal) {
  const field = distanceField(grid, goal);
  if (field[start.y][start.x] === Infinity) return [];

  const path = [start];
  let current = start;
  while (!samePos(current, goal)) {
    current = closerCells(grid, field, current)[0];
    path.push(current);
  }
  return path;
}
