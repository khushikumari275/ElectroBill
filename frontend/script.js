
// ===== ELECTROBILL HOME PAGE =====

// Display current year in footer
const footer = document.querySelector("footer");

if (footer) {
    const footerParagraphs = footer.querySelectorAll("p");

    if (footerParagraphs.length > 1) {
        footerParagraphs[1].textContent =
            `© ${new Date().getFullYear()} ElectroBill. All Rights Reserved.`;
    }
}

// Navigation link active effect
const navLinks = document.querySelectorAll(".nav-links a");

navLinks.forEach(link => {
    link.addEventListener("click", function () {
        navLinks.forEach(item => item.classList.remove("active"));
        this.classList.add("active");
    });
});

// Welcome message in browser console
console.log("Welcome to ElectroBill Electricity Management System!");
