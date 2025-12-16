// Check if user is logged in
const currentUser = localStorage.getItem('daycraft_user');

// Get current page filename
const path = window.location.pathname;
const page = path.split("/").pop();

// If not logged in and not on login/register page, redirect
if (!currentUser && page !== 'login.html' && page !== 'register.html') {
    window.location.href = 'login.html';
}

// If logged in and on login/register page, redirect to dashboard
if (currentUser && (page === 'login.html' || page === 'register.html')) {
    window.location.href = 'index.html';
}

// Helper to get user data
function getUser() {
    return currentUser ? JSON.parse(currentUser) : null;
}

// Helper to logout
function logout() {
    localStorage.removeItem('daycraft_user');
    window.location.href = 'login.html';
}
