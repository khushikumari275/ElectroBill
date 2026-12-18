
// ===== CUSTOMER DASHBOARD JAVASCRIPT =====

// Check logged-in customer
const customerId = sessionStorage.getItem("customerId");

if (!customerId) {
    window.location.href = "customer-login.html";
}

// Recheck login when returning through browser Back button
window.addEventListener("pageshow", function () {
    if (!sessionStorage.getItem("customerId")) {
        window.location.replace("customer-login.html");
    }
});

// ===== SIDEBAR NAVIGATION =====

const navigationLinks = document.querySelectorAll(".sidebar nav a");

navigationLinks.forEach(function (link) {

    link.addEventListener("click", function () {

        navigationLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");

    });

});


// ===== LOAD CUSTOMER DETAILS FROM BACKEND =====

async function loadCustomerDetails() {

    try {

        const response = await fetch(
            `http://localhost:8080/api/customers/${customerId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load customer details.");
        }

        const customer = await response.json();

        // Profile Details
        document.getElementById("customerName").textContent =
            customer.fullName || "Not Available";

        document.getElementById("customerEmail").textContent =
            customer.email || "Not Available";

        document.getElementById("customerPhone").textContent =
            customer.phone || "Not Available";

        document.getElementById("customerAddress").textContent =
            customer.address || "Not Available";

        // Connection Details
        document.getElementById("connectionType").textContent =
            customer.connectionType || "Not Available";

        document.getElementById("connectionDetailsType").textContent =
            customer.connectionType || "Not Available";

        document.getElementById("meterType").textContent =
            customer.meterType || "Not Available";

        document.getElementById("meterNumber").textContent =
            customer.meterNumber || "Not Available";

        document.getElementById("connectionStatus").textContent =
            customer.connectionStatus || "Not Available";

        // Customer ID
        document.getElementById("connectionId").textContent =
            customer.id || "Not Available";

        // Topbar Customer Name
        const topbarName = document.querySelector(".topbar");

        if (topbarName) {
            const customerNameElement =
                topbarName.querySelector(".user-name");

            if (customerNameElement) {
                customerNameElement.textContent = customer.fullName;
            }
        }

    } catch (error) {

        console.error("Dashboard Error:", error);
        alert("Unable to load customer details. Please try again.");

    }

}


// ===== LOAD CURRENT ELECTRICITY BILL =====


async function loadCurrentBill() {

    try {

        const response = await fetch(
            `http://localhost:8080/api/bills/customer/${customerId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load current bill.");
        }

        const bills = await response.json();

        if (bills.length === 0) {
            document.getElementById("billAmount").textContent = "₹0.00";
            document.getElementById("billStatus").textContent = "No Bill";
            document.getElementById("billUnits").textContent = "0 Units";

            document.getElementById("currentBill").textContent = "₹0.00";
            document.getElementById("paymentStatus").textContent = "No Bill";
            document.getElementById("unitsConsumed").textContent = "0 Units";

            return;
        }

        // Get latest generated bill
        const bill = bills.reduce((latest, current) =>
            current.id > latest.id ? current : latest
        );

        // Current Electricity Bill
        document.getElementById("billAmount").textContent =
            "₹" + Number(bill.totalAmount).toFixed(2);

        document.getElementById("billStatus").textContent =
            bill.paymentStatus;

        document.getElementById("billingMonth").textContent =
            bill.billingDate || "--";

        document.getElementById("billUnits").textContent =
            bill.unitsConsumed + " Units";

        document.getElementById("dueDate").textContent =
            bill.dueDate || "Not Available";

        // Account Overview Cards
        document.getElementById("currentBill").textContent =
            "₹" + Number(bill.totalAmount).toFixed(2);

        document.getElementById("paymentStatus").textContent =
            bill.paymentStatus;

        document.getElementById("unitsConsumed").textContent =
            bill.unitsConsumed + " Units";

    } catch (error) {

        console.error("Bill Error:", error);

    }

}


// ===== LOAD BILL HISTORY =====

async function loadBillHistory() {

    try {

        const response = await fetch(
            `http://localhost:8080/api/bills/customer/${customerId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load bill history.");
        }

        const bills = await response.json();

        const tableBody = document.getElementById("billHistoryTable");

        if (bills.length === 0) {
            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">No bill records available.</td>
                </tr>
            `;
            return;
        }

        tableBody.innerHTML = "";

        bills.forEach(function (bill) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${bill.id}</td>
                <td>${bill.billingDate || "--"}</td>
                <td>${bill.unitsConsumed} Units</td>
                <td>₹${bill.totalAmount.toFixed(2)}</td>
                <td>${bill.paymentStatus}</td>
            `;

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Bill History Error:", error);

    }

}

// ===== LOAD PAYMENT HISTORY =====

async function loadPaymentHistory() {

    try {

        const response = await fetch(
            `http://localhost:8080/api/payments/customer/${customerId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load payment history.");
        }

        const payments = await response.json();

        const tableBody = document.getElementById("paymentHistoryTable");

        if (payments.length === 0) {

            tableBody.innerHTML = `
                <tr>
                    <td colspan="5">No payment records available.</td>
                </tr>
            `;

            return;
        }

        tableBody.innerHTML = "";

        payments.forEach(function (payment) {

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${payment.id}</td>
                <td>${payment.paymentDate
                    ? new Date(payment.paymentDate).toLocaleDateString()
                    : "--"}</td>
                <td>₹${payment.amount.toFixed(2)}</td>
                <td>${payment.paymentStatus}</td>
                <td>${payment.transactionId || "Demo Receipt"}</td>
            `;

            tableBody.appendChild(row);

        });

    } catch (error) {

        console.error("Payment History Error:", error);

    }

}

// ===== PAY NOW BUTTON =====

const payNowButton = document.getElementById("payNowButton");

if (payNowButton) {

    payNowButton.addEventListener("click", async function () {

        try {

            const response = await fetch(
                `http://localhost:8080/api/bills/customer/${customerId}`
            );

            if (!response.ok) {
                throw new Error("Unable to load bill details.");
            }

            const bills = await response.json();

            if (bills.length === 0) {
                alert("No bill available for payment.");
                return;
            }

            const pendingBills = bills
                .filter(bill => bill.paymentStatus !== "Paid")
                .sort((a, b) => b.id - a.id);

            if (pendingBills.length === 0) {
                alert("You have no pending bills.");
                return;
            }

            const latestBill = pendingBills[0];

            sessionStorage.setItem("selectedBillId", latestBill.id);

            window.location.href = "../billing/payment.html";

        } catch (error) {

            alert("Error: " + error.message);

        }

    });

}



// ===== LOGOUT =====

const logoutLink = document.querySelector(".logout-link");

if (logoutLink) {

    logoutLink.addEventListener("click", function (event) {

        event.preventDefault();

        sessionStorage.clear();

        window.location.href = "customer-login.html";

    });

}


// ===== DASHBOARD INITIALIZATION =====

document.addEventListener("DOMContentLoaded", function () {

    console.log("ElectroBill Customer Dashboard loaded successfully.");

    if (customerId) {
      loadCustomerDetails();
      loadCurrentBill();
      loadBillHistory();
      loadPaymentHistory();
    }

});
