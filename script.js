const themeToggle = document.getElementById("themeToggle");
const calculateBtn = document.getElementById("calculateBtn");
const clearBtn = document.getElementById("clearBtn");
const resultDiv = document.getElementById("result");
const historyList = document.getElementById("historyList");

const storageKeys = {
  theme: "budget_theme",
  history: "budget_history"
};

function formatMoney(value) {
  return `${value.toFixed(2)} ₽`;
}

function getNumberValue(id) {
  return parseFloat(document.getElementById(id).value) || 0;
}

function renderHistory() {
  const raw = localStorage.getItem(storageKeys.history);
  const history = raw ? JSON.parse(raw) : [];

  historyList.innerHTML = "";
  if (!history.length) {
    historyList.innerHTML = "<li>История пуста. Сделайте первый расчёт.</li>";
    return;
  }

  history.forEach((item) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>${item.date}</strong><br>
      Доходы: ${formatMoney(item.totalIncome)} | Расходы: ${formatMoney(item.totalExpenses)} | Баланс: ${formatMoney(item.balance)}
    `;
    historyList.appendChild(li);
  });
}

function saveToHistory(data) {
  const raw = localStorage.getItem(storageKeys.history);
  const history = raw ? JSON.parse(raw) : [];
  history.unshift(data);
  const shortHistory = history.slice(0, 5);
  localStorage.setItem(storageKeys.history, JSON.stringify(shortHistory));
  renderHistory();
}

function generateAdvice(totalIncome, totalExpenses, biggestExpenseName, biggestExpenseValue) {
  if (totalIncome === 0 && totalExpenses === 0) {
    return "Добавьте значения доходов и расходов, чтобы получить анализ.";
  }

  if (totalIncome > 0 && totalExpenses / totalIncome > 0.8) {
    return `Расходы превышают 80% дохода. Проверьте категорию "${biggestExpenseName}" (${formatMoney(biggestExpenseValue)}).`;
  }

  if (totalIncome > totalExpenses) {
    return "Баланс положительный: можно отложить часть суммы в резерв или инвестиции.";
  }

  return "Баланс отрицательный: сократите переменные траты и проверьте обязательные платежи.";
}

function calculateBudget() {
  const incomeMain = getNumberValue("incomeMain");
  const incomeExtra = getNumberValue("incomeExtra");

  const expenses = {
    "Жильё": getNumberValue("expenseHousing"),
    "Еда": getNumberValue("expenseFood"),
    "Транспорт": getNumberValue("expenseTransport"),
    "Развлечения": getNumberValue("expenseFun"),
    "Прочее": getNumberValue("expenseOther")
  };

  const totalIncome = incomeMain + incomeExtra;
  const totalExpenses = Object.values(expenses).reduce((sum, value) => sum + value, 0);
  const balance = totalIncome - totalExpenses;

  let biggestExpenseName = "нет данных";
  let biggestExpenseValue = 0;
  for (const [name, value] of Object.entries(expenses)) {
    if (value > biggestExpenseValue) {
      biggestExpenseName = name;
      biggestExpenseValue = value;
    }
  }

  const advice = generateAdvice(totalIncome, totalExpenses, biggestExpenseName, biggestExpenseValue);

  resultDiv.style.display = "block";
  resultDiv.classList.toggle("negative", balance < 0);
  resultDiv.innerHTML = `
    <h3>Результат</h3>
    <p>Доходы: <strong>${formatMoney(totalIncome)}</strong></p>
    <p>Расходы: <strong>${formatMoney(totalExpenses)}</strong></p>
    <p>Баланс: <strong>${formatMoney(balance)}</strong></p>
    <p>Самая затратная категория: <strong>${biggestExpenseName}</strong></p>
    <p class="advice">${advice}</p>
  `;

  saveToHistory({
    date: new Date().toLocaleString("ru-RU"),
    totalIncome,
    totalExpenses,
    balance
  });
}

function clearForm() {
  document.querySelectorAll("input").forEach((input) => {
    input.value = "";
  });
  resultDiv.style.display = "none";
}

function applyTheme(theme) {
  document.body.classList.toggle("dark-theme", theme === "dark");
  themeToggle.textContent = theme === "dark" ? "☀️" : "🌙";
}

function initTheme() {
  const savedTheme = localStorage.getItem(storageKeys.theme) || "light";
  applyTheme(savedTheme);
}

themeToggle.addEventListener("click", () => {
  const nextTheme = document.body.classList.contains("dark-theme") ? "light" : "dark";
  localStorage.setItem(storageKeys.theme, nextTheme);
  applyTheme(nextTheme);
});

calculateBtn.addEventListener("click", calculateBudget);
clearBtn.addEventListener("click", clearForm);

initTheme();
renderHistory();
