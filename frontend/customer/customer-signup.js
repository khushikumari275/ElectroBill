
// ===== CUSTOMER SIGNUP JAVASCRIPT =====

const signupForm = document.getElementById("customerSignupForm");
const signupMessage = document.getElementById("signupMessage");

signupForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    // Get form values
    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim();
    const phone = document.getElementById("phone").value.trim();
    const address = document.getElementById("address").value.trim();
    const connectionType = document.getElementById("connectionType").value;
    const meterType = document.getElementById("meterType").value;
    const meterNumber = document.getElementById("meterNumber").value.trim();
    const password = document.getElementById("password").value;
    const confirmPassword = document.getElementById("confirmPassword").value;

    // Check empty fields
    if (
        !fullName || !email || !phone ||
        !address || !connectionType ||
        !meterType || !meterNumber ||
        !password || !confirmPassword
    ) {
        showMessage("Please fill in all fields.", "red");
        return;
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showMessage("Please enter a valid email address.", "red");
        return;
    }

    // Validate mobile number
    const phonePattern = /^[0-9]{10}$/;

    if (!phonePattern.test(phone)) {
        showMessage("Please enter a valid 10-digit mobile number.", "red");
        return;
    }

    // Validate meter number
    if (meterNumber.length < 5) {
        showMessage("Please enter a valid meter number.", "red");
        return;
    }

    // Validate password length
    if (password.length < 8) {
        showMessage("Password must contain at least 8 characters.", "red");
        return;
    }

    // Check password confirmation
    if (password !== confirmPassword) {
        showMessage("Passwords do not match.", "red");
        return;
    }

    // Send customer data to Spring Boot backend
    const customerData = {
        fullName: fullName,
        email: email,
        phone: phone,
        address: address,
        connectionType: connectionType,
        meterType: meterType,
        meterNumber: meterNumber,
        password: password
    };

    try {

        showMessage("Registering your account...", "#35b8ff");

        const response = await fetch(
            "http://localhost:8080/api/customers/register",
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(customerData)
            }
        );

        const result = await response.json();

        if (!response.ok) {
            showMessage(
                result.message || result.error || "Registration failed. Please try again.",
                "red"
            );
            return;
        }

        showMessage(
            "Registration successful! Your Customer ID is " + result.id,
            "#35b8ff"
        );

        signupForm.reset();

    } catch (error) {

        console.error("Signup Error:", error);

        showMessage(
            "Unable to connect to server. Please try again.",
            "red"
        );

    }

});

// Display messages
function showMessage(message, color) {

    signupMessage.textContent = message;
    signupMessage.style.color = color;

}
