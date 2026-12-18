
// ===== ADMIN LOGIN JAVASCRIPT =====

const adminLoginForm = document.getElementById("adminLoginForm");
const adminLoginMessage = document.getElementById("adminLoginMessage");

adminLoginForm.addEventListener("submit", async function (event) {

    event.preventDefault();

    const email = document.getElementById("adminEmail").value.trim();
    const password = document.getElementById("adminPassword").value;

    // Check empty fields
    if (email === "" || password === "") {
        showAdminMessage("Please fill in all fields.", "red");
        return;
    }

    // Validate email
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        showAdminMessage("Please enter a valid email address.", "red");
        return;
    }

    // Validate password length
    if (password.length < 8) {
        showAdminMessage("Password must contain at least 8 characters.", "red");
        return;
    }

    try {

        showAdminMessage("Verifying admin credentials...", "#35b8ff");

        const response = await fetch("http://localhost:8080/api/admin/login", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                email: email,
                password: password
            })

        });

        const data = await response.json();

        if (response.ok) {

            sessionStorage.setItem("adminLoggedIn", "true");

            showAdminMessage("Login successful! Redirecting...", "green");

            setTimeout(function () {
                window.location.href = "admin-dashboard.html";
            }, 1000);

        } else {

            showAdminMessage(data.message || "Invalid email or password.", "red");

        }

    } catch (error) {

        showAdminMessage(
            "Unable to connect to Java backend. Please try again.",
            "red"
        );

        console.error("Admin login error:", error);

    }

});

// Display message
function showAdminMessage(message, color) {

    adminLoginMessage.textContent = message;
    adminLoginMessage.style.color = color;

}
