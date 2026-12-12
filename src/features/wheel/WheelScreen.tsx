import { useWheelAnimation } from "./useWheelAnimation";
import { VISIBLE_ITEMS } from "./constants";
import styles from "./Wheel.module.css";

const rowStyle = { height: `${100 / VISIBLE_ITEMS}%` };

const WheelScreen = () => {
  const { spin, reelRef, list, winnerRow, isSpinning } = useWheelAnimation();

  return (
    <div className={styles.fullscreen}>
      <div className={`${styles.viewport} ${isSpinning ? styles.shiftDown : ''}`}>
        <div className={styles.list} ref={reelRef} style={rowStyle}>
          {list.map((name, idx) => (
            <div
              key={idx}
              className={`${styles.item} ${idx === winnerRow ? styles.winnerGlow : ''}`}
            >
              {name}
            </div>
          ))}
        </div>
        <div className={styles.selector} style={rowStyle} />
      </div>
      <button
        disabled={isSpinning}
        onClick={spin}
        className={`${isSpinning ? styles.hide : ''}`}
      >
        Вращать барабан!
      </button>
    </div>
  );
};

export default WheelScreen;
