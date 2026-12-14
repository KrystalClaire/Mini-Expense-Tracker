
let expenses = [
    {
        id: 1,
        title: "Lunch",
        amount: 150,
        category: "Food"
    },
    {
        id: 2,
        title: "Jeepney Fare",
        amount: 30,
        category: "Transport"
    },
    {
        id: 3,
        title: "Shopping",
        amount: 250,
        category: "Other"
    }
];

let currentFilter = "All";

const titleInput = document.getElementById("title");
const amountInput = document.getElementById("amount");
const categoryInput = document.getElementById("category");

const expenseList = document.getElementById("expenseList");
const totalAmount = document.getElementById("totalAmount");
const errorMessage = document.getElementById("errorMessage");
const expenseCount = document.getElementById("expenseCount");

const foodTotal = document.getElementById("foodTotal");
const transportTotal = document.getElementById("transportTotal");
const otherTotal = document.getElementById("otherTotal");

const filterButtons = document.querySelectorAll(".filter-btn");

const themeToggle = document.getElementById("themeToggle");
const themeSymbol = document.getElementById("themeSymbol");
const themeText = document.getElementById("themeText");

function formatCurrency(amount) {
    return "₱" + amount.toFixed(2);
}

function setTheme(theme) {

    const isDark = theme === "dark";

    document.body.classList.toggle("dark-mode", isDark);

    themeSymbol.textContent = isDark ? "☀" : "☾";
    themeText.textContent = isDark ? "Light Mode" : "Dark Mode";

    themeToggle.setAttribute(
        "aria-label",
        isDark ? "Switch to light mode" : "Switch to dark mode"
    );

    localStorage.setItem("kcashTheme", theme);
}

function toggleTheme() {

    const isDark = document.body.classList.contains("dark-mode");

    setTheme(isDark ? "light" : "dark");
}

function calculateTotal(displayedExpenses) {

    const total = displayedExpenses.reduce(
        (sum, expense) => sum + expense.amount,
        0
    );

    totalAmount.textContent = formatCurrency(total);
}

function updateSummary() {

    const food = expenses
        .filter(expense => expense.category === "Food")
        .reduce((sum, expense) => sum + expense.amount, 0);

    const transport = expenses
        .filter(expense => expense.category === "Transport")
        .reduce((sum, expense) => sum + expense.amount, 0);

    const other = expenses
        .filter(expense => expense.category === "Other")
        .reduce((sum, expense) => sum + expense.amount, 0);

    foodTotal.textContent = formatCurrency(food);
    transportTotal.textContent = formatCurrency(transport);
    otherTotal.textContent = formatCurrency(other);
}

function escapeHTML(value) {

    return value.replace(/[&<>"']/g, character => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[character]);

}

function displayExpenses() {

    const filteredExpenses = expenses.filter(expense => {
        return currentFilter === "All" ||
               expense.category === currentFilter;
    });

    const expenseHTML = filteredExpenses.map(expense => {

        const { title, amount, category } = expense;

        const categoryLabels = {
            Food: "MEALS",
            Transport: "TRAVEL",
            Other: "EXTRAS"
        };

        return `
            <div class="expense-item">

                <div class="expense-left">

                    <div class="expense-icon">
                        ${categoryLabels[category]}
                    </div>

                    <div>
                        <h4>${escapeHTML(title)}</h4>
                        <p>${category}</p>
                    </div>

                </div>

                <strong>${formatCurrency(amount)}</strong>

            </div>
        `;

    }).join("");

    expenseList.innerHTML = expenseHTML ||
        '<p class="empty">No expenses found.</p>';

    calculateTotal(filteredExpenses);
    updateSummary();

    expenseCount.textContent =
        filteredExpenses.length +
        (filteredExpenses.length === 1 ? " transaction" : " transactions");
}

function addExpense() {

    const title = titleInput.value.trim();
    const amount = Number(amountInput.value);
    const category = categoryInput.value;

    if (title === "") {

        errorMessage.textContent =
            "Please enter an expense title!";

        titleInput.focus();

        return;
    }

    if (
        amountInput.value.trim() === "" ||
        !Number.isFinite(amount) ||
        amount <= 0
    ) {

        errorMessage.textContent =
            "Please enter an amount greater than zero!";

        amountInput.focus();

        return;
    }

    const newExpense = {
        id: Date.now(),
        title: title,
        amount: amount,
        category: category
    };

    expenses = [...expenses, newExpense];

    titleInput.value = "";
    amountInput.value = "";
    errorMessage.textContent = "";

    currentFilter = "All";

    filterButtons.forEach(button => {

        button.classList.toggle(
            "active",
            button.dataset.category === "All"
        );

    });

    displayExpenses();
}

themeToggle.addEventListener("click", toggleTheme);

document.getElementById("addButton")
    .addEventListener("click", addExpense);

filterButtons.forEach(button => {

    button.addEventListener("click", () => {

        currentFilter = button.dataset.category;

        filterButtons.forEach(btn => {
            btn.classList.remove("active");
        });

        button.classList.add("active");

        displayExpenses();

    });

});

const savedTheme = localStorage.getItem("kcashTheme");

setTheme(savedTheme === "dark" ? "dark" : "light");

displayExpenses();
