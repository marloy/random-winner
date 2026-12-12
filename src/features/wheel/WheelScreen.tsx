import { useDispatch, useSelector } from "react-redux";
import type { RootState } from "../../app/store";
import { editParticipants, startSpin } from "../../slices/wheelSlice";
import Icon from "../../ui/Icon";
import ReelName from "./ReelName";
import { useWheelAnimation, type DrawSound } from "./useWheelAnimation";
import styles from "./Wheel.module.css";

function Reel({ sound }: { sound: DrawSound }) {
  const { participants, winner } = useSelector((state: RootState) => state.wheel);
  const rows = useWheelAnimation(sound);

  return (
    <div className={styles.reel} aria-hidden="true">
      <div className={styles.selector} data-selector />
      {rows.map(({ step, index, style }) => {
        const won = winner !== null && step === 0;
        const name = won ? winner : participants[index];
        return (
          <div className={styles.row} key={step} style={style} data-winner={won || undefined}>
            <ReelName name={name} />
          </div>
        );
      })}
    </div>
  );
}

export default function WheelScreen({ sound }: { sound: DrawSound }) {
  const { participants, winner, phase } = useSelector((state: RootState) => state.wheel);
  const dispatch = useDispatch();
  const spinning = phase === "spinning";
  const won = phase === "won";
  const last = participants.length === 1;
  const complete = participants.length === 0;

  function buttonLabel() {
    if (complete) return "Новый розыгрыш";
    if (last) return "Назвать победителя";
    if (spinning) return "Барабан крутится…";
    return won ? "Крутить ещё" : "Крутить барабан";
  }

  function spin() {
    if (spinning) return;
    if (complete) {
      dispatch(editParticipants());
      return;
    }
    sound.prepare();
    dispatch(startSpin());
  }

  return (
    <main className={styles.stage} data-phase={phase}>
      <h1 aria-live="polite" aria-atomic="true">
        {won ? (
          <>Поздравляем!<span className={styles.srOnly}> Победитель — {winner}</span></>
        ) : last ? "Последний участник" : spinning ? "Кому повезёт?" : "Барабан удачи"}
      </h1>
      <div className={styles.machine}>
        <Reel sound={sound} />
      </div>
      <button className="primary" data-spin onClick={spin} aria-disabled={spinning} autoFocus
        onKeyDown={event => { if (event.repeat && event.key === "Enter") event.preventDefault(); }}>
        {!spinning && <Icon name={won && !last ? "rotate" : "play"} size={19} />}
        {buttonLabel()}
      </button>
    </main>
  );
}
