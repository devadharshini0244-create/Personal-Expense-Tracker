
(function () {

    // Get HTML elements

    const balanceElement = document.getElementById("balance");
    const incomeElement = document.getElementById("totalIncome");
    const expenseElement = document.getElementById("totalExpenses");

    const transactionList = document.getElementById("transactionList");
    const emptyMessage = document.getElementById("emptyMessage");

    const incomeForm = document.getElementById("incomeForm");
    const expenseForm = document.getElementById("expenseForm");

    // Store transactions

    let transactions = [];

    // Format amounts in Indian Rupees

    function formatAmount(amount) {
        return "₹" + amount.toLocaleString("en-IN", {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });
    }

    // Save transactions in browser

    function saveData() {
        try {
            localStorage.setItem(
                "transactions",
                JSON.stringify(transactions)
            );
        } catch (error) {
            alert("Unable to save transactions in this browser.");
            console.error(error);
        }
    }

    // Update dashboard

    function updateDashboard() {

        let income = 0;
        let expenses = 0;

        transactions.forEach(function (item) {

            if (item.type === "income") {
                income += item.amount;
            } else if (item.type === "expense") {
                expenses += item.amount;
            }

        });

        let balance = income - expenses;

        balanceElement.textContent = formatAmount(balance);
        incomeElement.textContent = formatAmount(income);
        expenseElement.textContent = formatAmount(expenses);
    }

    // Display transactions

    function displayTransactions() {

        transactionList.innerHTML = "";

        emptyMessage.style.display =
            transactions.length === 0 ? "block" : "none";

        transactions.forEach(function (item, index) {

            const li = document.createElement("li");

            const details = document.createElement("div");
            details.className = "transaction-details";

            const description = document.createElement("strong");
            description.textContent = item.description;

            const type = document.createElement("span");
            type.className = "transaction-type";
            type.textContent =
                item.type === "income" ? "Income" : "Expense";

            details.appendChild(description);
            details.appendChild(type);

            const amount = document.createElement("span");
            amount.className = "transaction-amount";

            if (item.type === "income") {
                amount.classList.add("income-text");
                amount.textContent = "+ " + formatAmount(item.amount);
            } else {
                amount.classList.add("expense-text");
                amount.textContent = "- " + formatAmount(item.amount);
            }

            const deleteButton = document.createElement("button");
            deleteButton.textContent = "Delete";
            deleteButton.className = "delete-button";
            deleteButton.type = "button";

            deleteButton.addEventListener("click", function () {

                transactions.splice(index, 1);

                saveData();
                displayTransactions();
                updateDashboard();

            });

            li.appendChild(details);
            li.appendChild(amount);
            li.appendChild(deleteButton);

            transactionList.appendChild(li);

        });

    }

    // Add a transaction

    function addTransaction(description, amount, transactionType) {

        description = description.trim();
        amount = Number(amount);

        if (description === "") {
            alert("Please enter a description.");
            return false;
        }

        if (!Number.isFinite(amount) || amount <= 0) {
            alert("Please enter a valid amount greater than zero.");
            return false;
        }

        const transaction = {
            description: description,
            amount: amount,
            type: transactionType
        };

        transactions.push(transaction);

        saveData();
        displayTransactions();
        updateDashboard();

        return true;
    }

    // Add income form

    incomeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const description =
            document.getElementById("incomeDescription").value;

        const amount =
            document.getElementById("incomeAmount").value;

        const success = addTransaction(
            description,
            amount,
            "income"
        );

        if (success) {
            incomeForm.reset();
        }

    });

    // Add expense form

    expenseForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const description =
            document.getElementById("expenseDescription").value;

        const amount =
            document.getElementById("expenseAmount").value;

        const success = addTransaction(
            description,
            amount,
            "expense"
        );

        if (success) {
            expenseForm.reset();
        }

    });

    // Load saved transactions

    function loadData() {

        try {

            const savedData = localStorage.getItem("transactions");

            if (savedData !== null) {

                const parsedData = JSON.parse(savedData);

                if (Array.isArray(parsedData)) {

                    transactions = parsedData.filter(function (item) {

                        return (
                            item &&
                            typeof item.description === "string" &&
                            Number.isFinite(item.amount) &&
                            item.amount > 0 &&
                            (item.type === "income" ||
                             item.type === "expense")
                        );

                    });

                }

            }

        } catch (error) {

            console.error("Error loading saved transactions:", error);
            transactions = [];

        }

        displayTransactions();
        updateDashboard();

    }

    // Run when page opens

    loadData();

})();
