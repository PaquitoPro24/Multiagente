import "../styles/controls.css";

export default function Slider({ label, value, suffix = "", min, max, onChange }) {
  return (
    <label className="slider">
      <span>
        {label} <b>{value}{suffix}</b>
      </span>
      <input
        type="range"
        min={min}
        max={max}
        value={value}
        style={{ "--fill": (value - min) / (max - min) }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}
