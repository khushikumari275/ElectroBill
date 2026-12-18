
// ===== ELECTRICITY BILL CALCULATOR =====

const billForm = document.getElementById("billForm");

const customerIdInput = document.getElementById("customerId");
const meterNumberInput = document.getElementById("meterNumber");
const connectionTypeInput = document.getElementById("connectionType");

const customerId = sessionStorage.getItem("customerId");


// ===== FETCH CUSTOMER DETAILS =====

async function loadCustomerDetails() {

    if (!customerId) {
        alert("Please login first.");
        window.location.href = "../customer/customer-login.html";
        return;
    }

    try {

        const response = await fetch(
            `http://localhost:8080/api/customers/${customerId}`
        );

        if (!response.ok) {
            throw new Error("Unable to fetch customer details.");
        }

        const customer = await response.json();

        customerIdInput.value = customer.id;
        meterNumberInput.value = customer.meterNumber;
        connectionTypeInput.value = customer.connectionType;

        // Customer details should not be changed here
        connectionTypeInput.disabled = true;

    } catch (error) {

        alert(error.message);
    }
}

loadCustomerDetails();


// ===== GENERATE ELECTRICITY BILL =====

billForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const billingMonth =
        document.getElementById("billingMonth").value;

    const previousReading = Number(
        document.getElementById("previousReading").value
    );

    const currentReading = Number(
        document.getElementById("currentReading").value
    );

    const connectionType = connectionTypeInput.value;

    if (!customerIdInput.value || !meterNumberInput.value) {
        alert("Customer details are not loaded. Please login again.");
        return;
    }

    if (!billingMonth || previousReading < 0 || currentReading < 0) {
        alert("Please enter all details correctly.");
        return;
    }

    if (currentReading <= previousReading) {
        alert("Current reading must be greater than previous reading.");
        return;
    }

    // Demo rates
    let ratePerUnit;

    if (connectionType === "Domestic") {
        ratePerUnit = 5;
    } else if (connectionType === "Commercial") {
        ratePerUnit = 8;
    } else {
        alert("Invalid connection type.");
        return;
    }

    const billData = {
        customerId: Number(customerId),
        meterNumber: meterNumberInput.value,
        previousReading: previousReading,
        currentReading: currentReading,
        ratePerUnit: ratePerUnit
    };

    try {

        const response = await fetch(
            "http://localhost:8080/api/bills/generate",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(billData)
            }
        );

        if (!response.ok) {
            const errorMessage = await response.text();
            throw new Error(errorMessage);
        }

        const bill = await response.json();

        // Display bill details
        document.getElementById("resultConnection").textContent =
            bill.customerId;

        document.getElementById("resultType").textContent =
            connectionType;

        document.getElementById("resultMonth").textContent =
            billingMonth;

        document.getElementById("resultUnits").textContent =
            bill.unitsConsumed + " Units";

        document.getElementById("energyCharges").textContent =
            "₹" + bill.totalAmount.toFixed(2);

        // Fixed charges are not included in the current backend calculation
        document.getElementById("fixedCharges").textContent = "₹0";

        document.getElementById("totalAmount").textContent =
            "₹" + bill.totalAmount.toFixed(2);

        document.getElementById("billResult").scrollIntoView({
            behavior: "smooth"
        });

        alert("Electricity bill generated successfully!");

    } catch (error) {

        alert("Error: " + error.message);
    }

});
