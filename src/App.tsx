import waterBottleImage from "./assets/water-bottle.png";
import styles from "./App.module.css";
import { useState } from "react";
import type { WaterEntry, WaterTrackerSession } from "./types/waterTracker";
import type { SubmitEvent } from "react";
import TrackerScreen from "./components/TrackerScreen";
import { parsePositiveSafeInteger } from "./utils/parsePositiveSafeInteger";

const DEFAULT_DAILY_GOAL = "2000";

const THEME_STORAGE_KEY = "water-tracker-theme";

function App() {
  // Храним ввод строкой, чтобы пользователь мог полностью очистить поле
  const [dailyGoal, setDailyGoal] = useState(DEFAULT_DAILY_GOAL);
  // состояние ошибки
  const [error, setError] = useState<string | null>(null);

  // состояние сессии
  const [session, setSession] = useState<WaterTrackerSession | null>(null);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) === "dark"
        ? "dark"
        : "light";
    } catch {
      return "light";
    }
  });

  function handleThemeToggle() {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);

    try {
      localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
    } catch {
      // Переключатель работает и при недоступном хранилище.
    }
  }

  function handleStart(event: SubmitEvent<HTMLFormElement>) {
    // Обрабатываем отправку формы в React без перезагрузки страницы
    event.preventDefault();

    const dailyGoalMl = parsePositiveSafeInteger(dailyGoal);

    if (dailyGoalMl === null) {
      setError("Укажи цель в миллилитрах — целое число больше нуля");
      return;
    }

    setError(null);

    // новая сессия начинается с выбранной цели и пустой истории
    setSession({
      dailyGoalMl,
      entries: [],
      lastSelectedContainer: null,
    });
  }

  function handleAddWater(entry: WaterEntry) {
    setSession((currentSession) => {
      if (currentSession === null) {
        return currentSession;
      }

      const lastSelectedContainer =
        entry.source.method === "container"
          ? entry.source.container
          : currentSession.lastSelectedContainer;

      return {
        ...currentSession,
        entries: [...currentSession.entries, entry],
        lastSelectedContainer,
      };
    });
  }

  function handleUndoLastEntry() {
    setSession((currentSession) => {
      if (currentSession === null || currentSession.entries.length === 0) {
        return currentSession;
      }

      const entries = currentSession.entries.slice(0, -1);

      const lastContainerSource = entries.findLast(
        (entry) => entry.source.method === "container",
      )?.source;

      return {
        ...currentSession,
        entries,
        lastSelectedContainer:
          lastContainerSource?.method === "container"
            ? lastContainerSource.container
            : null,
      };
    });
  }

  function handleChangeGoal(dailyGoalMl: number) {
    setSession((currentSession) => {
      if (currentSession === null) {
        return currentSession;
      }

      return { ...currentSession, dailyGoalMl };
    });
  }
  function handleResetSession() {
    setSession(null);
    setDailyGoal(DEFAULT_DAILY_GOAL);
    setError(null);
  }

  const startScreen = (
    <main className={styles.page}>
      <form
        className={`${styles.startScreen} ${styles.startLayout}`}
        aria-labelledby="start-screen-title"
        onSubmit={handleStart}
        noValidate
      >
        <img
          className={styles.illustration}
          src={waterBottleImage}
          alt="Бутылка с водой"
        />

        <div className={styles.startContent}>
          <div className={styles.intro}>
            <h1 id="start-screen-title" className={styles.title}>
              Water Tracker <span aria-hidden="true">💧</span>
            </h1>

            <p className={styles.description}>
              Установи дневную цель и следи за прогрессом.
            </p>
          </div>

          <section
            className={styles.goalCard}
            aria-labelledby="daily-goal-title"
          >
            <h2 id="daily-goal-title" className={styles.sectionTitle}>
              Моя цель на сегодня
            </h2>

            <label htmlFor="daily-goal">Дневная цель, мл</label>

            <input
              id="daily-goal"
              className={styles.goalInput}
              type="number"
              min="1"
              step="1"
              value={dailyGoal}
              aria-invalid={error !== null}
              aria-describedby={error ? "daily-goal-error" : undefined}
              onChange={(event) => {
                setDailyGoal(event.target.value);
                setError(null);
              }}
            />

            {error && (
              <p id="daily-goal-error" className={styles.error} role="alert">
                {error}
              </p>
            )}
          </section>

          <aside className={styles.infoCard} aria-labelledby="water-info-title">
            <span className={styles.infoIcon} aria-hidden="true">
              i
            </span>

            <div>
              <h2 id="water-info-title" className={styles.infoTitle}>
                Сколько воды нужно пить?
              </h2>

              <p className={styles.infoText}>
                Потребность в воде индивидуальна и зависит от активности,
                климата и самочувствия. Выбери комфортную цель на сегодня, а
                приложение поможет следить за прогрессом
              </p>
            </div>
          </aside>

          <button className={styles.startButton} type="submit">
            Начать
          </button>
        </div>
      </form>
    </main>
  );

  return (
    <div className={styles.appShell} data-theme={theme}>
      <div className={styles.themeControls}>
        <button
          className={`${styles.secondaryButton} ${styles.themeButton}`}
          type="button"
          aria-describedby="current-theme"
          onClick={handleThemeToggle}
        >
          {theme === "light" ? "Включить темную тему" : "Включить светлую тему"}
        </button>

        <span
          id="current-theme"
          className={styles.visuallyHidden}
          role="status"
        >
          {theme === "light" ? "Сейчас светлая тема" : "Сейчас темная тема"}
        </span>
      </div>

      {session !== null ? (
        <TrackerScreen
          session={session}
          onAddWater={handleAddWater}
          onUndoLastEntry={handleUndoLastEntry}
          onChangeGoal={handleChangeGoal}
          onResetSession={handleResetSession}
        />
      ) : (
        startScreen
      )}
    </div>
  );
}

export default App;
