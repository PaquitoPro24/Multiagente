import "../styles/radar.css";

export default function Radar({ mission }) {
  const { grid, drones, victims } = mission;
  const width = grid[0].length;
  const height = grid.length;
  const diagonal = Math.hypot(width, height);
  const contacts = victims.filter((v) => !v.rescued);

  // Escala el mapa para que sus esquinas toquen el borde del radar.
  const position = ({ x, y }) => ({
    left: `${50 + ((x + 0.5 - width / 2) / diagonal) * 100}%`,
    top: `${50 + ((y + 0.5 - height / 2) / diagonal) * 100}%`,
  });

  return (
    <div>
      <div className="radar" aria-hidden="true">
        <div className="radar-grid"></div>
        <div className="radar-sweep"></div>
        {contacts.map((v) => (
          <div key={`v${v.id}`} className="blip victim" style={position(v)} />
        ))}
        {drones.map((d) => (
          <div key={`d${d.id}`} className="blip drone" style={position(d)} />
        ))}
      </div>
      <p className="radar-caption">
        {contacts.length} {contacts.length === 1 ? "CONTACT" : "CONTACTS"}
      </p>
    </div>
  );
}
