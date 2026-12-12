import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "./store";
import { editParticipants } from "../slices/wheelSlice";
import ParticipantsScreen from "../features/participants-input/ParticipantsScreen";
import WheelScreen from "../features/wheel/WheelScreen";
import { useDrawSound } from "../features/wheel/useDrawSound";
import Icon from "../ui/Icon";

function FullscreenButton() {
  const [active, setActive] = useState(Boolean(document.fullscreenElement));
  const [error, setError] = useState(false);

  useEffect(() => {
    const sync = () => setActive(Boolean(document.fullscreenElement));
    document.addEventListener("fullscreenchange", sync);
    return () => document.removeEventListener("fullscreenchange", sync);
  }, []);

  if (!document.fullscreenEnabled) return null;
  const label = active ? "Выйти из полноэкранного режима" : "На весь экран";
  async function toggle() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <button className="tool fullscreen" aria-label={label} title={label} onClick={toggle}>
      <Icon name={active ? "collapse" : "expand"} size={20} />
      <span className="toolLabel">{active ? "Свернуть" : "На весь экран"}</span>
      {error && <span role="alert">Полный экран недоступен</span>}
    </button>
  );
}

export default function App() {
  const { phase, participants } = useSelector((state: RootState) => state.wheel);
  const dispatch = useDispatch();
  const sound = useDrawSound();
  const soundLabel = sound.enabled ? "Выключить звук" : "Включить звук";

  return (
    <>
      <div className={phase === "editing" ? "winter" : "winter forest"} aria-hidden="true" />
      <header className="toolbar">
        {phase !== "editing" && (
          <button className="tool edit" onClick={() => dispatch(editParticipants())}
            disabled={phase === "spinning"} title="Изменить список"
            aria-label={`Изменить список участников. Осталось ${participants.length}`}>
            <Icon name="edit" size={18} />
            <span className="toolLabel">{phase === "won" ? "Осталось" : "Участники"}</span>
            <span className="count">{participants.length}</span>
          </button>
        )}
        <button className="tool" onClick={sound.toggle} aria-label="Звук" title={soundLabel}
          aria-pressed={sound.enabled}>
          <Icon name={sound.enabled ? "sound" : "muted"} size={20} />
          <span className="toolLabel">{sound.enabled ? "Со звуком" : "Без звука"}</span>
        </button>
        <FullscreenButton />
      </header>
      {phase === "editing"
        ? <ParticipantsScreen initialNames={participants} />
        : <WheelScreen sound={sound} />}
    </>
  );
}
