import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import App from "./App";

afterEach(() => {
  localStorage.removeItem("water-tracker-theme");
});

describe("Изменение цели и сброс сессии", () => {
  it("пересчитывает прогресс по новой цели и сохраняет историю", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Начать" }));

    const addButton = screen.getByRole("button", { name: "Добавить запись" });
    await user.click(addButton);
    await user.click(screen.getByRole("radio", { name: "300 мл" }));
    await user.click(addButton);

    const goalCard = within(
      screen.getByRole("region", { name: "Моя цель на сегодня" }),
    );
    const progress = within(
      screen.getByRole("region", { name: "Мой прогресс" }),
    );
    const history = within(
      screen.getByRole("region", { name: "История добавлений" }),
    );

    await user.click(goalCard.getByRole("button", { name: "Изменить цель" }));

    const goalInput = goalCard.getByRole("spinbutton", {
      name: "Новая дневная цель, мл",
    });
    expect(goalInput).toHaveValue(2000);

    await user.clear(goalInput);
    await user.type(goalInput, "1000{Enter}");

    expect(goalCard.getByText("1000 мл")).toBeInTheDocument();
    expect(progress.getByText("Выпито: 500 мл")).toBeInTheDocument();
    expect(progress.getByText("Осталось: 500 мл")).toBeInTheDocument();
    expect(progress.getByText("Выполнение цели: 50%")).toBeInTheDocument();
    expect(screen.getByTestId("bottle-water")).toHaveStyle({ height: "50%" });

    const entries = history.getAllByRole("listitem");
    expect(entries).toHaveLength(2);
    expect(entries[0]).toHaveTextContent("300 мл");
    expect(entries[1]).toHaveTextContent("200 мл");

    await user.click(goalCard.getByRole("button", { name: "Изменить цель" }));

    const reopenedInput = goalCard.getByRole("spinbutton", {
      name: "Новая дневная цель, мл",
    });
    expect(reopenedInput).toHaveValue(1000);

    await user.clear(reopenedInput);
    await user.type(reopenedInput, "400");
    await user.click(goalCard.getByRole("button", { name: "Сохранить цель" }));

    expect(goalCard.getByText("400 мл")).toBeInTheDocument();
    expect(progress.getByText("Выполнение цели: 125%")).toBeInTheDocument();
    expect(progress.getByText("Цель достигнута")).toBeInTheDocument();
    expect(
      progress.getByText("На 100 мл больше, чем планировалось"),
    ).toBeInTheDocument();
    expect(screen.getByTestId("bottle-water")).toHaveStyle({ height: "0%" });
  });

  it.each([
    { label: "пустое поле", value: "" },
    { label: "ноль", value: "0" },
    { label: "отрицательное число", value: "-200" },
    { label: "дробное число", value: "1.5" },
    { label: "число выше безопасного диапазона", value: "9007199254740992" },
  ])(
    "отклоняет неверную цель и позволяет исправить ввод — $label",
    async ({ value }) => {
      const user = userEvent.setup();
      render(<App />);

      await user.click(screen.getByRole("button", { name: "Начать" }));

      const goalCard = within(
        screen.getByRole("region", { name: "Моя цель на сегодня" }),
      );

      await user.click(goalCard.getByRole("button", { name: "Изменить цель" }));

      const goalInput = goalCard.getByRole("spinbutton", {
        name: "Новая дневная цель, мл",
      });
      await user.clear(goalInput);
      if (value !== "") {
        await user.type(goalInput, value);
      }

      await user.click(
        goalCard.getByRole("button", { name: "Сохранить цель" }),
      );

      expect(goalCard.getByRole("alert")).toHaveTextContent(
        "Укажи цель в миллилитрах — целое число больше нуля",
      );
      expect(goalInput).toHaveAttribute("aria-invalid", "true");
      expect(goalCard.getByText("2000 мл")).toBeInTheDocument();

      await user.clear(goalInput);
      await user.type(goalInput, "1000");

      expect(goalCard.queryByRole("alert")).not.toBeInTheDocument();

      await user.click(
        goalCard.getByRole("button", { name: "Сохранить цель" }),
      );

      expect(goalCard.getByText("1000 мл")).toBeInTheDocument();
    },
  );

  it("отменяет редактирование цели", async () => {
    const user = userEvent.setup();
    render(<App />);

    await user.click(screen.getByRole("button", { name: "Начать" }));

    const goalCard = within(
      screen.getByRole("region", { name: "Моя цель на сегодня" }),
    );
    await user.click(goalCard.getByRole("button", { name: "Изменить цель" }));

    const goalInput = goalCard.getByRole("spinbutton", {
      name: "Новая дневная цель, мл",
    });
    await user.clear(goalInput);
    await user.type(goalInput, "1000");
    await user.click(goalCard.getByRole("button", { name: "Отмена" }));

    expect(goalCard.getByText("2000 мл")).toBeInTheDocument();
    expect(goalCard.queryByRole("spinbutton")).not.toBeInTheDocument();
  });

  it("сохраняет сессию при отказе и создает пустую после подтверждения сброса", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.click(
      screen.getByRole("button", { name: "Включить темную тему" }),
    );

    const startGoalInput = screen.getByRole("spinbutton", {
      name: "Дневная цель, мл",
    });
    await user.clear(startGoalInput);
    await user.type(startGoalInput, "1000{Enter}");
    expect(
      screen.getByRole("button", { name: "Включить светлую тему" }),
    ).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Добавить запись" }));

    const resetButton = screen.getByRole("button", { name: "Сбросить сессию" });
    const confirmationName = "Подтверждение сброса сессии";

    await user.click(resetButton);

    const confirmation = within(
      screen.getByRole("region", { name: confirmationName }),
    );
    await user.click(
      confirmation.getByRole("button", { name: "Продолжить сессию" }),
    );

    expect(
      screen.queryByRole("region", { name: confirmationName }),
    ).not.toBeInTheDocument();
    expect(resetButton).toHaveFocus();
    expect(screen.getByText("1000 мл")).toBeInTheDocument();
    expect(screen.getByText("Выпито: 200 мл")).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("200 мл");

    await user.click(resetButton);

    const reopenedConfirmation = within(
      screen.getByRole("region", { name: confirmationName }),
    );
    await user.click(
      reopenedConfirmation.getByRole("button", { name: "Подтвердить сброс" }),
    );

    expect(
      screen.getByRole("spinbutton", { name: "Дневная цель, мл" }),
    ).toHaveValue(2000);
    expect(
      screen.getByRole("button", { name: "Включить светлую тему" }),
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Начать" }));

    expect(screen.getByText("Выпито: 0 мл")).toBeInTheDocument();
    expect(screen.getByText("Записей пока нет")).toBeInTheDocument();
    expect(screen.getByTestId("bottle-water")).toHaveStyle({ height: "100%" });
    expect(
      screen.getByRole("button", { name: "Отменить последнее добавление" }),
    ).toBeDisabled();
  });
});

describe("Светлая и темная тема", () => {
  it("переключает тему с клавиатуры и запоминает выбор", async () => {
    const user = userEvent.setup();
    const firstVisit = render(<App />);

    const themeButton = screen.getByRole("button", {
      name: "Включить темную тему",
    });
    expect(themeButton).toHaveAccessibleDescription("Сейчас светлая тема");

    await user.tab();
    expect(themeButton).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(themeButton).toHaveAccessibleName("Включить светлую тему");
    expect(themeButton).toHaveAccessibleDescription("Сейчас темная тема");

    firstVisit.unmount();
    const secondVisit = render(<App />);

    const restoredButton = screen.getByRole("button", {
      name: "Включить светлую тему",
    });
    expect(restoredButton).toHaveAccessibleDescription("Сейчас темная тема");

    await user.click(restoredButton);
    expect(restoredButton).toHaveAccessibleName("Включить темную тему");

    secondVisit.unmount();
    render(<App />);

    expect(
      screen.getByRole("button", { name: "Включить темную тему" }),
    ).toBeInTheDocument();
  });

  it("сохраняет цель, историю и ручной ввод при смене темы", async () => {
    const user = userEvent.setup();
    render(<App />);

    const goalInput = screen.getByRole("spinbutton", {
      name: "Дневная цель, мл",
    });
    await user.clear(goalInput);
    await user.type(goalInput, "1000{Enter}");
    await user.click(screen.getByRole("button", { name: "Добавить запись" }));
    await user.click(screen.getByRole("radio", { name: "Вручную" }));
    await user.type(
      screen.getByRole("textbox", { name: "Выпитый объем, мл" }),
      "275",
    );

    const themeButton = screen.getByRole("button", {
      name: "Включить темную тему",
    });
    await user.click(themeButton);

    expect(themeButton).toHaveAccessibleName("Включить светлую тему");
    expect(screen.getByText("1000 мл")).toBeInTheDocument();
    expect(screen.getByRole("listitem")).toHaveTextContent("200 мл");
    expect(
      screen.getByRole("textbox", { name: "Выпитый объем, мл" }),
    ).toHaveValue("275");
  });
});
