import { useRef, useState } from "react";
import styles from "../App.module.css";

type SessionResetProps = {
  onResetSession: () => void;
};

export default function SessionReset({ onResetSession }: SessionResetProps) {
  const [isConfirming, setIsConfirming] = useState(false);
  const resetButtonRef = useRef<HTMLButtonElement>(null);

  function cancelReset() {
    setIsConfirming(false);
    resetButtonRef.current?.focus();
  }

  return (
    <div className={styles.sessionReset}>
      <button
        ref={resetButtonRef}
        className={styles.secondaryButton}
        type="button"
        aria-expanded={isConfirming}
        aria-controls={isConfirming ? "session-reset-confirmation" : undefined}
        onClick={() => setIsConfirming(!isConfirming)}
      >
        Сбросить сессию
      </button>

      {isConfirming && (
        <section
          id="session-reset-confirmation"
          className={styles.goalCard}
          aria-label="Подтверждение сброса сессии"
        >
          <p>История добавлений будет удалена. Откроется стартовый экран.</p>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={cancelReset}
          >
            Продолжить сессию
          </button>
          <button
            className={styles.secondaryButton}
            type="button"
            onClick={onResetSession}
          >
            Подтвердить сброс
          </button>
        </section>
      )}
    </div>
  );
}
