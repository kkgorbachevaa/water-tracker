import { useState } from "react";
import type { SubmitEvent } from "react";
import styles from "../App.module.css";
import { parsePositiveSafeInteger } from "../utils/parsePositiveSafeInteger";

type DailyGoalCardProps = {
  dailyGoalMl: number;
  onChangeGoal: (dailyGoalMl: number) => void;
};

export default function DailyGoalCard({
  dailyGoalMl,
  onChangeGoal,
}: DailyGoalCardProps) {
  const [draftGoal, setDraftGoal] = useState<string | null>(null);
  const [showError, setShowError] = useState(false);

  function closeEditor() {
    setDraftGoal(null);
    setShowError(false);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextGoalMl = parsePositiveSafeInteger(draftGoal ?? "");

    if (nextGoalMl === null) {
      setShowError(true);
      return;
    }

    onChangeGoal(nextGoalMl);
    closeEditor();
  }

  return (
    <section className={styles.goalCard} aria-labelledby="session-goal-title">
      <h2 id="session-goal-title" className={styles.sectionTitle}>
        Моя цель на сегодня
      </h2>
      <p>{dailyGoalMl} мл</p>

      {draftGoal === null ? (
        <button
          className={styles.secondaryButton}
          type="button"
          onClick={() => setDraftGoal(String(dailyGoalMl))}
        >
          Изменить цель
        </button>
      ) : (
        <form
          className={styles.goalEditForm}
          aria-label="Изменить дневную цель"
          onSubmit={handleSubmit}
          noValidate
        >
          <label htmlFor="edit-daily-goal">Новая дневная цель, мл</label>
          <input
            id="edit-daily-goal"
            className={styles.goalInput}
            type="number"
            min="1"
            step="1"
            value={draftGoal}
            aria-invalid={showError}
            aria-describedby={showError ? "edit-daily-goal-error" : undefined}
            onChange={(event) => {
              setDraftGoal(event.target.value);
              setShowError(false);
            }}
          />

          {showError && (
            <p id="edit-daily-goal-error" className={styles.error} role="alert">
              Укажи цель в миллилитрах — целое число больше нуля
            </p>
          )}

          <button className={styles.startButton} type="submit">
            Сохранить цель
          </button>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={closeEditor}
          >
            Отмена
          </button>
        </form>
      )}
    </section>
  );
}
