import { useEffect, useState } from "react";
import MapGrid from "../components/MapGrid";
import Radar from "../components/Radar";
import HUD from "../components/HUD";
import MissionLog from "../components/MissionLog";
import ControlPanel from "../components/ControlPanel";
import { DEFAULT_CONFIG, createMission, stepMission } from "../logic/simulation";
import { randomSeed } from "../logic/rng";

const BASE_TICK_MS = 300;

export default function Home() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [mission, setMission] = useState(() =>
    createMission(randomSeed(), DEFAULT_CONFIG)
  );
  const [run, setRun] = useState(0); // cambia con cada misión para reiniciar el mapa
  const [running, setRunning] = useState(true);
  const [speed, setSpeed] = useState(1);
  const [nightVision, setNightVision] = useState(false);

  const tickMs = BASE_TICK_MS / speed;
  const active = running && !mission.complete;

  useEffect(() => {
    if (!active) return;
    const interval = setInterval(() => setMission(stepMission), tickMs);
    return () => clearInterval(interval);
  }, [active, tickMs]);

  function start(seed, nextConfig = config) {
    setMission(createMission(seed, nextConfig));
    setRun((r) => r + 1);
  }

  function changeConfig(change) {
    const next = { ...config, ...change };
    setConfig(next);
    start(mission.seed, next);
  }

  const status = mission.complete ? "complete" : running ? "running" : "paused";

  return (
    <div className={`tactical-screen${nightVision ? " night-vision" : ""}`}>
      <h1 className="tactical-title">🛰 TACTICAL UAV RESCUE SYSTEM</h1>
      <p className="tactical-subtitle">
        Real-time multi-agent drone coordination over disaster zone.
      </p>

      <div className="tactical-layout">
        <div className="left-panel">
          <Radar mission={mission} />
          <HUD mission={mission} />
        </div>

        <div className="center-panel">
          <MapGrid key={run} mission={mission} status={status} tickMs={tickMs} />
        </div>

        <div className="right-panel">
          <ControlPanel
            config={config}
            onConfig={changeConfig}
            speed={speed}
            onSpeed={setSpeed}
            status={status}
            onToggleRun={() => setRunning(!running)}
            onStep={() => setMission(stepMission)}
            onRestart={() => start(mission.seed)}
            onNewMap={() => start(randomSeed())}
            nightVision={nightVision}
            onToggleVision={() => setNightVision(!nightVision)}
          />
          <MissionLog log={mission.log} />
        </div>
      </div>
    </div>
  );
}
