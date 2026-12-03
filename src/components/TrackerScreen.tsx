import { useState } from "react";
import type { WaterEntry, WaterTrackerSession } from "../types/waterTracker";
import styles from "../App.module.css";
import { calculateDailyProgress } from "../utils/calculateDailyProgress";
import AddWaterForm from "./AddWaterForm";
import DailyGoalCard from "./DailyGoalCard";
import SessionReset from "./SessionReset";
import WaterBottle from "./WaterBottle";
import WaterHistory from "./WaterHistory";

type TrackerScreenProps = {
  session: WaterTrackerSession;
  onAddWater: (entry: WaterEntry) => void;
  onChangeGoal: (dailyGoalMl: number) => void;
  onUndoLastEntry: () => void;
  onResetSession: () => void;
};

// Сессией управляет App, а экран отображает данные и передает действия
export default function TrackerScreen({
  session,
  onAddWater,
  onUndoLastEntry,
  onChangeGoal,
  onResetSession,
}: TrackerScreenProps) {
  const [hasReachedGoalDuringSession, setHasReachedGoalDuringSession] =
    useState(false);
  const progress = calculateDailyProgress(session);

  const goalDifferenceMl = progress.consumedMl - session.dailyGoalMl;
  const goalReached = goalDifferenceMl >= 0;
  // Запоминаем первое достижение, чтобы отмена не запускала анимации заново
  if (goalReached && !hasReachedGoalDuringSession) {
    setHasReachedGoalDuringSession(true);
  }

  // Округляем только отображение, сохраняя точность самих расчетов
  const formattedProgress = progress.progressPercent.toLocaleString("ru-RU", {
    maximumFractionDigits: 1,
  });

  return (
    <main className={styles.page}>
      <section
        className={`${styles.startScreen} ${styles.trackerScreen} ${hasReachedGoalDuringSession ? styles.goalCelebration : ""}`}
      >
        <h1 id="tracker-title" className={styles.title}>
          Сегодня <span aria-hidden="true">💧</span>
        </h1>

        <div className={styles.trackerSummary}>
          <DailyGoalCard
            dailyGoalMl={session.dailyGoalMl}
            onChangeGoal={onChangeGoal}
          />

          <section
            className={styles.goalCard}
            aria-labelledby="daily-progress-title"
          >
            <h2 id="daily-progress-title" className={styles.sectionTitle}>
              Мой прогресс
            </h2>

            <div className={styles.progressContent}>
              <WaterBottle
                levelPercent={progress.bottleLevelPercent}
                showGoalSplash={hasReachedGoalDuringSession}
              />

              <div className={styles.progressMetrics}>
                <p className={styles.remainingMetric}>
                  Осталось: {progress.remainingMl}&nbsp;мл
                </p>
                <p>Выпито: {progress.consumedMl}&nbsp;мл</p>
                <p>Выполнение цели: {formattedProgress}%</p>
              </div>
            </div>

            <div className={styles.goalStatus} role="status">
              {goalReached && (
                <p className={styles.goalReached}>
                  <span aria-hidden="true">✓</span> Цель достигнута
                </p>
              )}

              {goalDifferenceMl > 0 && (
                <p>На {goalDifferenceMl}&nbsp;мл больше, чем планировалось</p>
              )}
            </div>
          </section>
        </div>
        <AddWaterForm onAddWater={onAddWater} />
        <WaterHistory
          entries={session.entries}
          onUndoLastEntry={onUndoLastEntry}
        />
        <SessionReset onResetSession={onResetSession} />
      </section>
    </main>
  );
}
