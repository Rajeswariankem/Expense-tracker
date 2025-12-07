let expenseChart = null;
function getCategoryTotals() {
  const categories = {
    food: 0,
    travel: 0,
    rent: 0,
    shopping: 0,
    general: 0,
    others: 0,
  };

  transactions.forEach((t) => {
    if (t.type === "expense") {
      categories[t.category] += t.amount;
    }
  });

  return categories;
}

function updateChart() {
  const totals = getCategoryTotals();
  const labels = Object.keys(totals);
  const values = Object.values(totals);
  const placeholder = document.querySelector(".chart-placeholder");
  if (placeholder) placeholder.style.display = "none";
  const ctx = document.getElementById("expense-chart").getContext("2d");
  if (expenseChart !== null) {
    expenseChart.destroy();
  }
  expenseChart = new Chart(ctx, {
    type: "doughnut",
    data: {
      labels: labels,
      datasets: [
        {
          label: "Spending by Category",
          data: values,
          backgroundColor: [
            "#F87171", // food
            "#60A5FA", // travel
            "#FBBF24", // rent
            "#A78BFA", // shopping
            "#34D399", // general
            "#9CA3AF", // others
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      plugins: {
        legend: {
          position: "bottom",
          align: "center",
          labels: {
            usePointStyle: true,
            pointStyle: "rect",
            boxWidth: 12,
            padding: 15,
            font: {
              size: 12,
              weight: "500",
            },
            color: "#4B5563",
          },
          tooltip: {
            cornerRadius: 8,
          },
        },
      },
    },
  });
}

function saveData() {
  localStorage.setItem("transactions", JSON.stringify(transactions));
}

function loadData() {
  const stored = localStorage.getItem("transactions");
  if (stored) {
    transactions = JSON.parse(stored);
    renderTransactions();
    updateSummary();
    updateChart();
  }
}
const textInput = document.getElementById("text");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const balanceamount = document.getElementById("balance-amount");
const incomeamount = document.getElementById("income-amount");
const expenseamount = document.getElementById("expense-amount");

const transactionList = document.getElementById("transaction-list");

let transactions = [];

const form = document.getElementById("transaction-form");
form.addEventListener("submit", function (e) {
  e.preventDefault();
  if (
    textInput.value.trim() === "" ||
    amountInput.value === "" ||
    typeInput.value === "" ||
    categoryInput.value === "" ||
    dateInput.value === ""
  ) {
    showToast("Please fill all fields before adding a transaction.");
    return;
  }

  if (Number(amountInput.value) <= 0) {
    showToast("Please enter a valid amount greater than 0.");
    form.reset();
    return;
  }

  const transaction = {
    id: Date.now(),
    text: textInput.value.trim(),
    amount: Number(amountInput.value),
    type: typeInput.value,
    category: categoryInput.value,
    date: dateInput.value,
  };
  transactions.push(transaction);
  addTransaction(transaction);
  updateSummary();
  showToast("Transaction added & Data is saved!", "success");
  saveData();
  form.reset();
  updateChart();
});

function addTransaction(transaction) {
  const li = document.createElement("li");
  li.classList.add("transaction", transaction.type);
  li.innerHTML = `<div class="transaction-main">
              <span class="text">${transaction.text}</span>
              <span class="meta"
                >${transaction.category} • ${transaction.date}</span
              >
            </div>

            <span class="amount">
              ${transaction.type === "income" ? "+ ₹" : "- ₹"}${
    transaction.amount
  }
            </span>

            <button class="delete-btn" onclick="deleteTransaction(${
              transaction.id
            })">×</button>`;
  transactionList.appendChild(li);
}

function updateSummary() {
  let income = 0;
  let expense = 0;
  transactions.forEach((t) => {
    if (t.type === "income") {
      income += t.amount;
    } else {
      expense += t.amount;
    }
  });
  incomeamount.textContent = `₹${income}`;
  expenseamount.textContent = `₹${expense}`;
  balanceamount.textContent = `₹${income - expense}`;
}

function deleteTransaction(id) {
  transactions = transactions.filter((t) => t.id !== id);
  renderTransactions();
  updateSummary();
  showToast("Transaction deleted!", "error");
  updateChart();
  saveData();
}

function renderTransactions() {
  transactionList.innerHTML = "";
  transactions.forEach((t) => addTransaction(t));
}

function showToast(message, type = "error") {
  const toast = document.getElementById("toast");
  const toastmessage = document.getElementById("toast-message");

  toastmessage.textContent = message;
  const line = toast.querySelector(".toast-line");

  line.classList.remove("success", "error", "info");
  line.classList.add(type);

  line.style.animation = "none";
  void line.offsetWidth;
  line.style.animation = "toastLine 3s linear forwards";
  toast.classList.add("show");
  setTimeout(() => {
    hideToast();
  }, 3000);
}

function hideToast() {
  const toast = document.getElementById("toast");
  const toastmessage = document.getElementById("toast-message");
  const line = toast.querySelector(".toast-line");
  toast.classList.remove("show");

  setTimeout(() => {
    toastmessage.textContent = "";
    line.style.animation = "none";
    line.classList.remove("success", "error", "info");
    void line.offsetWidth;
    line.style.animation = "";
  }, 400);
}

document.getElementById("toast-close").addEventListener("click", hideToast);

const filterAllBtn = document.getElementById("filter-all");
const filterIncomeBtn = document.getElementById("filter-income");
const filterExpenseBtn = document.getElementById("filter-expense");
const filterCategorySelect = document.getElementById("filter-category");

let activeTypeFilter = "all";

let activeCategoryFilter = "all";

function filterTransactions(filterType, category = "all") {
  let filtered = transactions;
  if (activeTypeFilter !== "all") {
    filtered = filtered.filter((t) => t.type === activeTypeFilter);
  }

  if (activeCategoryFilter !== "all") {
    filtered = filtered.filter((t) => t.category === activeCategoryFilter);
  }

  transactionList.innerHTML = "";
  filtered.forEach(addTransaction);
}

filterAllBtn.addEventListener("click", () => {
  activeTypeFilter = "all";
  setActive(filterAllBtn);
  filterTransactions();
});

filterIncomeBtn.addEventListener("click", () => {
  activeTypeFilter = "income";
  setActive(filterIncomeBtn);
  filterTransactions();
});

filterExpenseBtn.addEventListener("click", () => {
  activeTypeFilter = "expense";
  setActive(filterExpenseBtn);
  filterTransactions();
});

filterCategorySelect.addEventListener("change", () => {
  activeCategoryFilter = filterCategorySelect.value;
  filterTransactions();
});

function setActive(activeButton) {
  document
    .querySelectorAll(".filter-btn")
    .forEach((btn) => btn.classList.remove("active"));
  activeButton.classList.add("active");
}

loadData();

const confirmModal = document.getElementById("confirm-modal");
const confirmOk = document.getElementById("confirm-ok");
const confirmCancel = document.getElementById("confirm-cancel");
const resetBtn = document.getElementById("reset-btn");

function openResetConfirm() {
  confirmModal.classList.remove("hidden");
}

confirmCancel.addEventListener("click", () => {
  confirmModal.classList.add("hidden");
});

confirmOk.addEventListener("click", () => {
  transactions = [];
  localStorage.removeItem("transactions");
  renderTransactions();
  updateSummary();
  updateChart();
  showToast("All data has been reset successfully!");
  activeTypeFilter = "all";
  activeCategoryFilter = "all";
  setActive(document.getElementById("filter-all"));
  filterCategorySelect.value = "all";

  const placeholder = document.querySelector(".chart-placeholder");
  if (placeholder) placeholder.style.display = "block";
  confirmModal.classList.add("hidden");
});

resetBtn.addEventListener("click", () => {
  confirmModal.classList.remove("hidden");
});

const okBtn = document.getElementById("confirm-ok");
const cancelBtn = document.getElementById("confirm-cancel");

cancelBtn.addEventListener("mouseenter", () => {
  okBtn.classList.remove("active");
});

cancelBtn.addEventListener("mouseleave", () => {
  okBtn.classList.add("active");
});
