// Textos de la interfaz que dependen del estado de la misión.

const NUMBERS = [
  "no", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine",
  "ten", "eleven", "twelve", "thirteen", "fourteen", "fifteen", "sixteen",
  "seventeen", "eighteen", "nineteen", "twenty",
];

const capitalize = (text) => text[0].toUpperCase() + text.slice(1);
export const count = (n, one, many) => `${n} ${n === 1 ? one : many}`;

// Coordenada de una celda en el mapa: columna con letra y fila con número.
export const gridRef = ({ x, y }) => `${String.fromCharCode(65 + x)}${y + 1}`;

export function headline({ victims }) {
  const waiting = victims.filter((v) => !v.rescued).length;
  if (waiting === 0) return "Everyone is safe";
  return `${capitalize(NUMBERS[waiting])} ${waiting === 1 ? "person" : "people"} waiting`;
}

export function situation({ victims, drones, tick, complete }) {
  if (complete) {
    const cells = drones.reduce((total, d) => total + d.distance, 0);
    return `Done in ${tick} steps, with ${count(cells, "cell", "cells")} flown.`;
  }

  const waiting = victims.filter((v) => !v.rescued).length;
  if (waiting === 0) return "The drones are flying home.";

  const claimed = drones.filter((d) => d.targetId !== null).length;
  if (claimed === 0) return "No drone has been sent yet.";
  if (claimed === waiting) {
    return waiting === 1 ? "A drone is on its way." : "Each of them has a drone on its way.";
  }
  return `${claimed} ${claimed === 1 ? "has" : "have"} a drone on its way, ${waiting - claimed} ${
    waiting - claimed === 1 ? "does" : "do"
  } not.`;
}
