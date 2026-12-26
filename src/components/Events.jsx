import { count, gridRef } from "../logic/wording";
import { DroneBadge } from "./Glyphs";
import "../styles/events.css";

const Drone = ({ id }) => (
  <>
    <span className="sr-only">Drone {id}</span>
    <DroneBadge id={id} />
  </>
);

function Sentence({ event, victims }) {
  const place = () => gridRef(victims.find((v) => v.id === event.victim));
  switch (event.type) {
    case "assign":
      return (
        <>
          <Drone id={event.drone} /> takes {place()}, {count(event.cost, "cell", "cells")} away
        </>
      );
    case "rescue":
      return (
        <>
          <Drone id={event.drone} /> reaches {place()}
        </>
      );
    case "swap":
      return (
        <>
          <Drone id={event.drones[0]} /> and <Drone id={event.drones[1]} /> meet head-on and trade
          targets
        </>
      );
    default:
      return "All drones are home";
  }
}

export default function Events({ mission }) {
  const { log, victims, seed } = mission;
  return (
    <section className="events">
      <header>
        <h2>What happened</h2>
        <span>Map {seed}</span>
      </header>
      {log.length === 0 && <p>Nothing yet. The first calls go out on step 1.</p>}
      <ol tabIndex={0} aria-label="Events, newest first">
        {[...log].reverse().map((event) => (
          <li key={event.id}>
            <span className="step">
              <span className="sr-only">Step </span>
              {event.tick}
            </span>
            <span>
              <Sentence event={event} victims={victims} />
            </span>
          </li>
        ))}
      </ol>
    </section>
  );
}
