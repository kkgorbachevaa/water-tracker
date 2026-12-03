import styles from "../App.module.css";
import { containerTypeOptions } from "../data/waterOptions";
import type { WaterEntry } from "../types/waterTracker";

type WaterHistoryProps = {
  entries: readonly WaterEntry[];
  onUndoLastEntry: () => void;
};

const timeFormatter = new Intl.DateTimeFormat("ru-RU", {
  hour: "2-digit",
  minute: "2-digit",
});

export default function WaterHistory({
  entries,
  onUndoLastEntry,
}: WaterHistoryProps) {
  // Разворачиваем копию, чтобы сохранить порядок записей в сессии
  const newestFirst = [...entries].reverse();

  return (
    <section
      className={`${styles.goalCard} ${styles.historyCard}`}
      aria-labelledby="water-history-title"
    >
      <h2 id="water-history-title" className={styles.sectionTitle}>
        История добавлений
      </h2>

      {newestFirst.length === 0 ? (
        <p>Записей пока нет</p>
      ) : (
        <ul>
          {newestFirst.map((entry) => {
            const { source } = entry;

            const sourceLabel =
              source.method === "manual"
                ? "Вручную"
                : (containerTypeOptions.find(
                    (option) => option.value === source.container.type,
                  )?.label ?? "Емкость");

            return (
              <li key={entry.id}>
                <strong>{entry.amountMl}&nbsp;мл</strong>
                {" · "}
                {sourceLabel}
                {" · "}
                <time dateTime={entry.addedAt}>
                  {timeFormatter.format(new Date(entry.addedAt))}
                </time>
              </li>
            );
          })}
        </ul>
      )}
      <button
        className={styles.undoButton}
        type="button"
        onClick={onUndoLastEntry}
        disabled={entries.length === 0}
      >
        Отменить последнее добавление
      </button>
    </section>
  );
}
