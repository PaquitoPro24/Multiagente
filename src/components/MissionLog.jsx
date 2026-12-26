import "../styles/log.css";

export default function MissionLog({ log }) {
  return (
    <div className="mission-log">
      <h2>MISSION LOG</h2>
      <ol role="log" tabIndex={0} aria-label="Mission log, newest first">
        {[...log].reverse().map((event) => (
          <li key={event.id} className={event.type}>
            <span className="tick">{String(event.tick).padStart(3, "0")}</span>
            {event.text}
          </li>
        ))}
      </ol>
    </div>
  );
}
