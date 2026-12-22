
const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("filter");
const errorMessage = document.getElementById("error-message");

const getTodayDate = () => {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
};

let transactions = [];

try {
    transactions = JSON.parse(localStorage.getItem("transactions")) || [];

    if (!Array.isArray(transactions)) {
        transactions = [];
    }
} catch (error) {
    transactions = [];
}

const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

dateInput.value = getTodayDate();

const calculateIncome = () => {
    return transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);
};

const calculateExpenses = () => {
    return transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);
};

const calculateBalance = () => {
    return calculateIncome() - calculateExpenses();
};

const showSummary = () => {
    document.getElementById("total-income").textContent =
        formatCurrency(calculateIncome());

    document.getElementById("total-expenses").textContent =
        formatCurrency(calculateExpenses());

    document.getElementById("balance").textContent =
        formatCurrency(calculateBalance());
};

const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};

const displayTransactions = () => {
    transactionList.replaceChildren();

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions.filter(transaction => {
        return selectedFilter === "all" ||
            transaction.type === selectedFilter;
    });

    if (filteredTransactions.length === 0) {
        const emptyMessage = document.createElement("p");

        emptyMessage.id = "empty-message";

        emptyMessage.textContent = transactions.length === 0
            ? "No transactions yet. Add your first transaction!"
            : "No transactions found for this filter.";

        transactionList.appendChild(emptyMessage);
        return;
    }

    filteredTransactions.forEach(transaction => {
        const item = document.createElement("div");
        item.className = "transaction-item";

        const details = document.createElement("div");

        const title = document.createElement("h3");
        title.textContent = transaction.description;

        const info = document.createElement("p");
        info.textContent =
            `${transaction.category} | ${transaction.date}`;

        details.append(title, info);

        const amount = document.createElement("strong");

        const sign = transaction.type === "income" ? "+" : "-";

        amount.textContent =
            sign + formatCurrency(transaction.amount);

        amount.className = transaction.type;

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-btn";

        deleteButton.addEventListener("click", () => {
            deleteTransaction(transaction.id);
        });

        item.append(details, amount, deleteButton);

        transactionList.appendChild(item);
    });
};

const addTransaction = (description, amount, type, category, date) => {
    if (
        !description.trim() ||
        !Number.isFinite(amount) ||
        amount <= 0 ||
        !["income", "expense"].includes(type) ||
        !category ||
        !date
    ) {
        errorMessage.textContent =
            "Please enter all details correctly.";

        return;
    }

    const transaction = {
        id: Date.now() + Math.random(),
        description: description.trim(),
        amount,
        type,
        category,
        date
    };

    transactions.push(transaction);

    saveTransactions();
    updateApplication();

    errorMessage.textContent = "";

    transactionForm.reset();

    dateInput.value = getTodayDate();
};

const deleteTransaction = (id) => {
    transactions = transactions.filter(transaction => {
        return transaction.id !== id;
    });

    saveTransactions();
    updateApplication();
};

const updateApplication = () => {
    showSummary();
    displayTransactions();
};

transactionForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const description = descriptionInput.value;
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    addTransaction(description, amount, type, category, date);
});

filterInput.addEventListener("change", displayTransactions);

updateApplication();
