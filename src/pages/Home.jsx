import { useEffect, useState } from "react";
import CityMap from "../components/CityMap";
import Events from "../components/Events";
import Flights from "../components/Flights";
import Playback from "../components/Playback";
import Scenario from "../components/Scenario";
import { randomSeed } from "../logic/rng";
import { DEFAULT_CONFIG, createMission, stepMission } from "../logic/simulation";
import { headline, situation } from "../logic/wording";
import "../styles/layout.css";

const BASE_TICK_MS = 300;

export default function Home() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [mission, setMission] = useState(() =>
    createMission(randomSeed(), DEFAULT_CONFIG)
  );
  const [run, setRun] = useState(0); // cambia con cada misión para reiniciar el mapa
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [night, setNight] = useState(false);

  const tickMs = BASE_TICK_MS / speed;
  const active = running && !mission.complete;

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => setMission(stepMission), tickMs);
    return () => clearInterval(interval);
  }, [active, tickMs]);

  useEffect(() => {
    document.documentElement.classList.toggle("night", night);
  }, [night]);

  function start(seed, nextConfig = config) {
    setMission(createMission(seed, nextConfig));
    setRun((r) => r + 1);
  }

  function changeConfig(change) {
    const next = { ...config, ...change };
    setConfig(next);
    start(mission.seed, next);
  }

  return (
    <main className="app">
      <div className="sheet">
        <header className="brief">
          <h1>Tactical UAV Rescue</h1>
          <div role="status">
            <p className="headline">{headline(mission)}</p>
            <p className="situation">{situation(mission)}</p>
          </div>
        </header>
        <Flights mission={mission} />
        <Playback
          complete={mission.complete}
          running={running}
          speed={speed}
          onToggleRun={() => setRunning(!running)}
          onStep={() => setMission(stepMission)}
          onRestart={() => start(mission.seed)}
          onSpeed={setSpeed}
        />
        <Events mission={mission} />
      </div>

      <div className="field">
        <CityMap key={run} mission={mission} tickMs={tickMs} />
        <Scenario
          config={config}
          night={night}
          onConfig={changeConfig}
          onNewMap={() => start(randomSeed())}
          onToggleNight={() => setNight(!night)}
        />
      </div>
    </main>
  );
}
