import styles from "./WaterBottle.module.css";

type WaterBottleProps = {
  levelPercent: number;
  showGoalSplash: boolean;
};

export default function WaterBottle({
  levelPercent,
  showGoalSplash,
}: WaterBottleProps) {
  return (
    <div className={styles.bottle} aria-hidden="true">
      <div className={styles.neck} />
      <div className={styles.body}>
        <div
          className={styles.water}
          data-testid="bottle-water"
          style={{ height: `${levelPercent}%` }}
        />
      </div>
      <div className={styles.cap}>
        {showGoalSplash && (
          <div className={styles.goalSplash}>
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
        )}
      </div>
    </div>
  );
}
