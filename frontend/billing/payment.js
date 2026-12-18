
const paymentForm = document.getElementById("paymentForm");
const paymentMessage = document.getElementById("paymentMessage");

const customerId = sessionStorage.getItem("customerId");
const billId = sessionStorage.getItem("selectedBillId");

let currentBill = null;

async function loadPaymentDetails() {

    if (!customerId || !billId) {
        alert("Please select a bill from your dashboard first.");
        window.location.href = "../customer/customer-dashboard.html";
        return;
    }

    try {
        const response = await fetch(
            `http://localhost:8080/api/bills/customer/${customerId}`
        );

        if (!response.ok) {
            throw new Error("Unable to load bill details.");
        }

        const bills = await response.json();

        currentBill = bills.find(
            bill => String(bill.id) === String(billId)
        );

        if (!currentBill || currentBill.paymentStatus === "Paid") {
            throw new Error("Bill not found or already paid.");
        }

        const customerResponse = await fetch(
            `http://localhost:8080/api/customers/${customerId}`
        );

        if (!customerResponse.ok) {
            throw new Error("Unable to load customer details.");
        }

        const customer = await customerResponse.json();

        document.getElementById("customerName").textContent =
            customer.fullName;

        document.getElementById("connectionId").textContent =
            customer.id;

        document.getElementById("billingMonth").textContent =
            currentBill.billingDate || "--";

        document.getElementById("unitsConsumed").textContent =
            currentBill.unitsConsumed + " Units";

        document.getElementById("totalAmount").textContent =
            "₹" + currentBill.totalAmount.toFixed(2);

    } catch (error) {
        paymentMessage.textContent = error.message;
        paymentMessage.style.color = "red";
    }
}

paymentForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    if (!currentBill) {
        paymentMessage.textContent = "Bill details are not available.";
        paymentMessage.style.color = "red";
        return;
    }

    const selectedMethod = document.querySelector(
        'input[name="paymentMethod"]:checked'
    );

    if (!selectedMethod) {
        paymentMessage.textContent = "Please select a payment method.";
        paymentMessage.style.color = "red";
        return;
    }

    const paymentData = {
        billId: currentBill.id,
        customerId: Number(customerId),
        amount: currentBill.totalAmount,
        paymentMethod: selectedMethod.value
    };

    try {

        const response = await fetch(
            "http://localhost:8080/api/payments/make",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(paymentData)
            }
        );

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage);
        }

        const payment = await response.json();

        paymentMessage.textContent =
            "Demo payment successful! Payment ID: " + payment.id;

        paymentMessage.style.color = "green";

        paymentForm.querySelector("button[type='submit']").disabled = true;

    } catch (error) {
        paymentMessage.textContent = "Payment failed: " + error.message;
        paymentMessage.style.color = "red";
    }

});

loadPaymentDetails();
