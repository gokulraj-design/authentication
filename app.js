// --- View Management ---
function showView(viewId) {
    const views = ['login-view', 'password-login-view', 'signup-view', 'forgot-view', 'feedback-area'];
    views.forEach(id => {
        document.getElementById(id).classList.add('hidden');
    });
    document.getElementById(viewId).classList.remove('hidden');

    // Reset status icon and progress bar if coming back to a main view
    if (viewId !== 'feedback-area') {
        document.getElementById('progress-bar').style.width = '0';
        document.querySelector('.subtitle').classList.remove('hidden');
    }
}

// --- Data Persistence (LocalStorage) ---
function getUsers() {
    const users = localStorage.getItem('unipass_users');
    return users ? JSON.parse(users) : [];
}

function saveUsers(users) {
    localStorage.setItem('unipass_users', JSON.stringify(users));
}

// --- Auth Handlers ---
function handleSignup(event) {
    event.preventDefault();
    const name = document.getElementById('signup-name').value;
    const email = document.getElementById('signup-email').value;
    const password = document.getElementById('signup-password').value;

    const users = getUsers();
    if (users.find(u => u.email === email)) {
        alert("This email is already registered.");
        return;
    }

    users.push({ name, email, password });
    saveUsers(users);

    simulateAuth(`Creating account for ${name}...`, "fa-user-plus", () => {
        alert("Account created successfully! You can now login.");
        showView('password-login-view');
    });
}

function handleLogin(event) {
    event.preventDefault();
    const email = document.getElementById('login-email').value;
    const password = document.getElementById('login-password').value;

    const users = getUsers();
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        document.getElementById('dashboard-name').innerText = user.name;
        simulateAuth(`Welcome back, ${user.name}...`, "fa-shield-check", () => {
            transitionToDashboard();
        });
    } else {
        alert("Invalid email or password.");
    }
}

function handleForgot(event) {
    event.preventDefault();
    const email = document.getElementById('forgot-email').value;

    simulateAuth("Sending recovery link...", "fa-envelope-circle-check", () => {
        alert(`A recovery link has been sent to ${email}`);
        showView('password-login-view');
    });
}

// --- Passwordless Simulations ---
function startBiometric() {
    simulateAuth("Scanning Fingerprint...", "fa-fingerprint", transitionToDashboard);
}

function startFaceAuth() {
    simulateAuth("Scanning Face...", "fa-face-viewfinder", transitionToDashboard);
}

function startPush() {
    simulateAuth("Sending push notification...", "fa-mobile-screen-button", transitionToDashboard);
}

// --- Common Simulation Engine ---
function simulateAuth(message, iconClass, callback) {
    const feedbackArea = document.getElementById('feedback-area');
    const statusMsg = document.getElementById('status-msg');
    const statusIcon = document.getElementById('status-icon');
    const progressBar = document.getElementById('progress-bar');

    // Hide all other views first
    const views = ['login-view', 'password-login-view', 'signup-view', 'forgot-view'];
    views.forEach(id => document.getElementById(id).classList.add('hidden'));

    feedbackArea.classList.remove('hidden');
    statusMsg.innerText = message;
    statusIcon.innerHTML = `<i class="fa-solid ${iconClass} fa-beat" style="--fa-animation-duration: 1.5s;"></i>`;

    // Reset progress bar
    progressBar.style.width = '0';

    setTimeout(() => {
        progressBar.style.width = '100%';
    }, 100);

    setTimeout(() => {
        statusIcon.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #64ffda;"></i>`;
        statusMsg.innerText = "Success!";

        setTimeout(() => {
            if (callback) callback();
        }, 800);
    }, 2000);
}

// --- Transitions ---
function transitionToDashboard() {
    const authScreen = document.getElementById('auth-screen');
    const dashboardScreen = document.getElementById('dashboard-screen');

    authScreen.style.opacity = '0';
    authScreen.style.transition = 'opacity 0.5s ease';

    setTimeout(() => {
        authScreen.classList.add('hidden');
        dashboardScreen.classList.remove('hidden');
        dashboardScreen.style.opacity = '0';
        dashboardScreen.style.transition = 'opacity 0.1s ease'; // faster fade in for dashboard

        setTimeout(() => {
            dashboardScreen.style.opacity = '1';
        }, 50);
    }, 500);
}

function logout() {
    location.reload();
}
