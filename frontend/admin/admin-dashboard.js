
// ===== ADMIN DASHBOARD JAVASCRIPT =====


// ===== ADMIN LOGIN CHECK =====

if (sessionStorage.getItem("adminLoggedIn") !== "true") {
    window.location.replace("admin-login.html");
}

window.addEventListener("pageshow", function () {
    if (sessionStorage.getItem("adminLoggedIn") !== "true") {
        window.location.replace("admin-login.html");
    }
});


// Sidebar Navigation
const navigationLinks = document.querySelectorAll(".sidebar nav a");

navigationLinks.forEach(function (link) {
    link.addEventListener("click", function () {
        navigationLinks.forEach(function (item) {
            item.classList.remove("active");
        });

        link.classList.add("active");
    });
});



// ===== LOAD CUSTOMERS =====

async function loadCustomers() {
    try {
        const response = await fetch("http://localhost:8080/api/admin/customers");

        if (!response.ok) {
            throw new Error("Unable to load customers.");
        }

        const customers = await response.json();

        document.getElementById("totalCustomers").textContent = customers.length;

        const table = document.getElementById("customerTable");
        table.innerHTML = "";

        if (customers.length === 0) {
            table.innerHTML = `<tr><td colspan="10">No customer records available.</td></tr>`;
            return;
        }

        customers.forEach(function (customer) {

            const row = document.createElement("tr");

            const values = [
                customer.id,
                customer.fullName,
                customer.email,
                customer.phone,
                customer.address,
                customer.connectionType,
                customer.meterType,
                customer.meterNumber,
                customer.connectionStatus
            ];

            values.forEach(function (value) {
                const cell = document.createElement("td");
                cell.textContent = value ?? "--";
                row.appendChild(cell);
            });

            // Action column
            const actionCell = document.createElement("td");

            if (customer.connectionStatus === "Pending") {

                const approveButton = document.createElement("button");
                approveButton.textContent = "Approve";
                approveButton.className = "approve-btn";
                approveButton.dataset.id = customer.id;

                const rejectButton = document.createElement("button");
                rejectButton.textContent = "Reject";
                rejectButton.className = "reject-btn";
                rejectButton.dataset.id = customer.id;

                actionCell.appendChild(approveButton);
                actionCell.appendChild(rejectButton);

            } else {

                actionCell.textContent = "No Action";

            }

            row.appendChild(actionCell);
            table.appendChild(row);
        });

        // Approve customer
        table.querySelectorAll(".approve-btn").forEach(function (button) {

            button.addEventListener("click", function () {
                updateConnectionStatus(button.dataset.id, "Approved");
            });

        });

        // Reject customer
        table.querySelectorAll(".reject-btn").forEach(function (button) {

            button.addEventListener("click", function () {
                updateConnectionStatus(button.dataset.id, "Rejected");
            });

        });

    } catch (error) {
        console.error("Customer Error:", error);
    }
}


// ===== UPDATE CONNECTION STATUS =====

async function updateConnectionStatus(customerId, status) {

    const confirmAction = confirm(
        "Are you sure you want to " + status + " this connection?"
    );

    if (!confirmAction) {
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:8080/api/admin/customers/${customerId}/status`,
            {
                method: "PUT",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    status: status
                })
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || "Status update failed.");
        }

        alert("Connection status updated to " + status + "!");

        loadCustomers();

    } catch (error) {

        alert(error.message);
        console.error("Status Update Error:", error);

    }
}



// ===== LOAD BILLS =====

async function loadBills() {
    try {
        const response = await fetch("http://localhost:8080/api/admin/bills");

        if (!response.ok) {
            throw new Error("Unable to load bills.");
        }

        const bills = await response.json();

        document.getElementById("totalBills").textContent = bills.length;

        const table = document.getElementById("adminBillTable");
        table.innerHTML = "";

        if (bills.length === 0) {
            table.innerHTML = `<tr><td colspan="8">No bill records available.</td></tr>`;
            return;
        }

        const customersResponse = await fetch("http://localhost:8080/api/admin/customers");
        if (!customersResponse.ok) {
            throw new Error("Unable to load customer names.");
        }

        const customers = await customersResponse.json();

        bills.forEach(function (bill) {
            const customer = customers.find(
                item => item.id === bill.customerId
            );

            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${bill.id}</td>
                <td>${bill.customerId}</td>
                <td>${customer ? customer.fullName : "Unknown"}</td>
                <td>${bill.billingDate || "--"}</td>
                <td>${bill.unitsConsumed} Units</td>
                <td>₹${bill.totalAmount.toFixed(2)}</td>
                <td>${bill.dueDate || "Not Available"}</td>
                <td>${bill.paymentStatus}</td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Bill Error:", error);
    }
}


// ===== LOAD PAYMENTS =====


async function loadPayments() {
    try {
        const [paymentResponse, billResponse] = await Promise.all([
            fetch("http://localhost:8080/api/admin/payments"),
            fetch("http://localhost:8080/api/admin/bills")
        ]);

        if (!paymentResponse.ok || !billResponse.ok) {
            throw new Error("Unable to load payment or bill data.");
        }

        const payments = await paymentResponse.json();
        const bills = await billResponse.json();

        const paidCount = payments.filter(
            payment => payment.paymentStatus === "Success"
        ).length;

        const pendingCount = bills.filter(
            bill => bill.paymentStatus === "Pending"
        ).length;

        document.getElementById("paidPayments").textContent = paidCount;
        document.getElementById("pendingPayments").textContent = pendingCount;

        const table = document.getElementById("adminPaymentTable");
        table.innerHTML = "";

        if (payments.length === 0) {
            table.innerHTML = `<tr><td colspan="6">No payment records available.</td></tr>`;
            return;
        }

        payments.forEach(function (payment) {
            const row = document.createElement("tr");

            row.innerHTML = `
                <td>${payment.id}</td>
                <td>${payment.customerId}</td>
                <td>${payment.paymentDate ? new Date(payment.paymentDate).toLocaleDateString() : "--"}</td>
                <td>₹${payment.amount.toFixed(2)}</td>
                <td>${payment.paymentMethod}</td>
                <td>${payment.paymentStatus}</td>
            `;

            table.appendChild(row);
        });

    } catch (error) {
        console.error("Payment Error:", error);
    }
}



// ===== REPORT BUTTONS =====


// ===== REPORT DOWNLOAD FUNCTION =====

function downloadCSV(filename, data) {

    if (data.length === 0) {
        alert("No records available for this report.");
        return;
    }

    const headers = Object.keys(data[0]);

    const csvRows = [
        headers.join(","),

        ...data.map(function (row) {
            return headers.map(function (header) {
                const value = row[header] ?? "";
                return `"${String(value).replace(/"/g, '""')}"`;
            }).join(",");
        })
    ];

    const csvContent = "\uFEFF" + csvRows.join("\n");

    const blob = new Blob([csvContent], {
        type: "text/csv;charset=utf-8;"
    });

    const link = document.createElement("a");

    const url = URL.createObjectURL(blob);

    link.href = url;
    link.download = filename;

    link.click();

    URL.revokeObjectURL(url);
}


// ===== CUSTOMER REPORT =====

document.getElementById("customerReportButton").addEventListener("click", async function () {

    try {

        const response = await fetch("http://localhost:8080/api/admin/customers");

        if (!response.ok) {
            throw new Error("Unable to load customer report.");
        }

        const customers = await response.json();

        downloadCSV("Customer_Report.csv", customers);

    } catch (error) {
        alert("Customer report could not be downloaded.");
        console.error(error);
    }

});


// ===== BILLING REPORT =====

document.getElementById("billingReportButton").addEventListener("click", async function () {

    try {

        const response = await fetch("http://localhost:8080/api/admin/bills");

        if (!response.ok) {
            throw new Error("Unable to load billing report.");
        }

        const bills = await response.json();

        downloadCSV("Billing_Report.csv", bills);

    } catch (error) {
        alert("Billing report could not be downloaded.");
        console.error(error);
    }

});


// ===== PAYMENT REPORT =====

document.getElementById("paymentReportButton").addEventListener("click", async function () {

    try {

        const response = await fetch("http://localhost:8080/api/admin/payments");

        if (!response.ok) {
            throw new Error("Unable to load payment report.");
        }

        const payments = await response.json();

        downloadCSV("Payment_Report.csv", payments);

    } catch (error) {
        alert("Payment report could not be downloaded.");
        console.error(error);
    }

});


// ===== DASHBOARD INITIALIZATION =====

document.addEventListener("DOMContentLoaded", function () {

    console.log("ElectroBill Admin Dashboard loaded successfully.");

    loadCustomers();
    loadBills();
    loadPayments();

});


// ===== ADMIN LOGOUT =====

const adminLogoutLink = document.querySelector(".logout-link");

if (adminLogoutLink) {

    adminLogoutLink.addEventListener("click", function (event) {

        event.preventDefault();

        sessionStorage.removeItem("adminLoggedIn");

        window.location.href = "admin-login.html";

    });

}

