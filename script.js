
// Get HTML elements
const transactionForm = document.getElementById("transaction-form");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");

const transactionList = document.getElementById("transaction-list");
const filterInput = document.getElementById("filter");
const errorMessage = document.getElementById("error-message");

// Store transactions
let transactions = JSON.parse(localStorage.getItem("transactions")) || [];

// Currency formatter
const formatCurrency = (amount) => {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(amount);
};

// Set today's date by default
dateInput.value = new Date().toISOString().split("T")[0];


// Calculate total income
const calculateIncome = () => {
    return transactions
        .filter(transaction => transaction.type === "income")
        .reduce((total, transaction) => total + transaction.amount, 0);
};


// Calculate total expenses
const calculateExpenses = () => {
    return transactions
        .filter(transaction => transaction.type === "expense")
        .reduce((total, transaction) => total + transaction.amount, 0);
};


// Calculate balance
const calculateBalance = () => {
    return calculateIncome() - calculateExpenses();
};


// Update summary cards
const showSummary = () => {

    document.getElementById("total-income").textContent =
        formatCurrency(calculateIncome());

    document.getElementById("total-expenses").textContent =
        formatCurrency(calculateExpenses());

    document.getElementById("balance").textContent =
        formatCurrency(calculateBalance());
};


// Save transactions in LocalStorage
const saveTransactions = () => {
    localStorage.setItem("transactions", JSON.stringify(transactions));
};


// Display transactions
const displayTransactions = () => {

    transactionList.replaceChildren();

    const selectedFilter = filterInput.value;

    const filteredTransactions = transactions.filter(transaction => {
        return selectedFilter === "all" ||
            transaction.type === selectedFilter;
    });

    if (filteredTransactions.length === 0) {

        const emptyMessage = document.createElement("p");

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


// Add a transaction
const addTransaction = (
    description, amount, type, category, date
) => {

    if (!description.trim() || !Number.isFinite(amount) ||
        amount <= 0 || !type || !category || !date) {

        errorMessage.textContent =
            "Please enter all details correctly.";

        return;
    }

    const transaction = {
        id: Date.now(),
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

    dateInput.value = new Date().toISOString().split("T")[0];
};


// Delete a transaction
const deleteTransaction = (id) => {

    transactions = transactions.filter(transaction => {
        return transaction.id !== id;
    });

    saveTransactions();
    updateApplication();
};


// Update the entire application
const updateApplication = () => {
    showSummary();
    displayTransactions();
};


// Handle form submission
transactionForm.addEventListener("submit", (event) => {

    event.preventDefault();

    const description = descriptionInput.value;
    const amount = Number(amountInput.value);
    const type = typeInput.value;
    const category = categoryInput.value;
    const date = dateInput.value;

    addTransaction(description, amount, type, category, date);
});


// Handle transaction filtering
filterInput.addEventListener("change", displayTransactions);


// Display saved transactions when page loads
updateApplication();
