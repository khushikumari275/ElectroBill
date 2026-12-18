
// ===== CUSTOMER LOGIN JAVASCRIPT =====

const loginForm = document.getElementById("customerLoginForm");
const loginMessage = document.getElementById("loginMessage");

loginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const password = document.getElementById("password").value;

    // Check empty fields
    if (email === "" || password === "") {
        loginMessage.textContent = "Please fill in all fields.";
        loginMessage.style.color = "#ff6b6b";
        return;
    }

    // Email validation
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        loginMessage.textContent = "Please enter a valid email address.";
        loginMessage.style.color = "#ff6b6b";
        return;
    }

    if (password.length < 8) {
        loginMessage.textContent = "Password must contain at least 8 characters.";
        loginMessage.style.color = "#ff6b6b";
        return;
    }

    // Connect with backend
    loginMessage.textContent = "Please wait...";
    loginMessage.style.color = "#35b8ff";

    try {

        const response = await fetch(
            "http://localhost:8080/api/customers/login",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: email,
                    password: password
                })
            }
        );

        const result = await response.text();

        if (!response.ok) {
            throw new Error(result);
        }

        const customer = JSON.parse(result);

        // Store safe customer details for dashboard
        sessionStorage.setItem("customerId", customer.id);
        sessionStorage.setItem("customerName", customer.fullName);
        sessionStorage.setItem("customerEmail", customer.email);

        loginMessage.textContent = "Login successful!";
        loginMessage.style.color = "#35b8ff";

        // Open customer dashboard
        setTimeout(function () {
            window.location.href = "customer-dashboard.html";
        }, 1000);

    } catch (error) {

        loginMessage.textContent =
            error.message || "Login failed. Please try again.";

        loginMessage.style.color = "#ff6b6b";

    }

});

// ===== FORGOT PASSWORD =====

const forgotPassword = document.getElementById("forgotPassword");

forgotPassword.addEventListener("click", function (event) {

    event.preventDefault();

    alert("Forgot Password feature will be available later.");

});
