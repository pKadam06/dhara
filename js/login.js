// =============================
// DHARA LOGIN
// =============================

const form = document.getElementById("loginForm");
const loginBtn = document.getElementById("loginBtn");
const message = document.getElementById("message");
const togglePassword = document.getElementById("togglePassword");
const password = document.getElementById("password");
const googleLoginBtn = document.getElementById("googleLoginBtn");
const rememberMe = document.getElementById("rememberMe");

const isLocalFrontend = window.location.protocol === "file:"
    || ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
const API_BASE_URL = window.DHARA_API_BASE_URL || (isLocalFrontend
    ? `http://${window.location.hostname || "localhost"}:5000/api`
    : `${window.location.origin}/api`);

function saveSession(token, userJson, remember = true) {
    const store = remember ? localStorage : sessionStorage;
    const other = remember ? sessionStorage : localStorage;
    other.removeItem("dharaToken");
    other.removeItem("dharaUser");
    store.setItem("dharaToken", token);
    store.setItem("dharaUser", userJson);
}

function resetGoogleButton() {
    if (!googleLoginBtn) return;
    googleLoginBtn.disabled = false;
    googleLoginBtn.innerHTML = '<i class="fa-brands fa-google"></i> Continue with Google';
}

window.addEventListener("pageshow", resetGoogleButton);

googleLoginBtn?.addEventListener("click", () => {
    googleLoginBtn.disabled = true;
    googleLoginBtn.textContent = "Connecting to Google...";
    window.location.href = `${API_BASE_URL}/auth/google`;
});

const googleParams = new URLSearchParams(window.location.hash.slice(1));
const googleToken = googleParams.get("google_token");
const googleUser = googleParams.get("google_user");
const googleError = googleParams.get("google_error");

if (googleToken && googleUser) {
    try {
        const parsedUser = JSON.parse(googleUser);
        if (!parsedUser || !parsedUser.email) {
            throw new Error("Invalid user data");
        }
        saveSession(googleToken, JSON.stringify(parsedUser), true);
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
        window.location.href = "dashboard.html";
    } catch {
        message.className = "error";
        message.textContent = "Google sign-in succeeded, but your login data could not be saved. Please try again.";
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
} else if (googleError) {
    message.className = "error";
    message.textContent = googleError;
    window.history.replaceState(null, "", window.location.pathname + window.location.search);
}

// Show / Hide Password
togglePassword?.addEventListener("click", () => {
    if (password.type === "password") {
        password.type = "text";
        togglePassword.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        password.type = "password";
        togglePassword.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
});

// Login
form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const email = document.getElementById("email").value.trim();
    const userPassword = password.value;

    if (!email || !userPassword) {
        message.textContent = "Please fill all fields.";
        message.className = "error";
        return;
    }

    loginBtn.textContent = "Signing In...";
    loginBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, password: userPassword })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
            throw new Error(data.message || "Login failed");
        }

        if (!data.token || !data.user) {
            throw new Error("The server returned an incomplete login response. Please try again.");
        }

        saveSession(data.token, JSON.stringify(data.user), rememberMe ? rememberMe.checked : true);

        message.className = "success";
        message.textContent = "Login Successful! Redirecting...";

        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 900);
    } catch (error) {
        message.className = "error";
        message.textContent = error instanceof TypeError
            ? "Cannot reach the DHARA server. Check that the backend is running and try again."
            : error.message;
        loginBtn.textContent = "Login";
        loginBtn.disabled = false;
    }
});

// =============================
// FORGOT PASSWORD MODAL
// =============================

const forgotLink = document.getElementById("forgotPasswordLink");
const resetModal = document.getElementById("resetModal");
const closeResetModal = document.getElementById("closeResetModal");
const sendResetOtpBtn = document.getElementById("sendResetOtpBtn");
const resetForm = document.getElementById("resetForm");
const resetMessage = document.getElementById("resetMessage");
const resetSubmitBtn = document.getElementById("resetSubmitBtn");

function openResetModal() {
    if (!resetModal) return;
    resetModal.hidden = false;
    const loginEmail = document.getElementById("email")?.value.trim();
    const resetEmail = document.getElementById("resetEmail");
    if (loginEmail && resetEmail && !resetEmail.value) {
        resetEmail.value = loginEmail;
    }
    if (resetMessage) {
        resetMessage.textContent = "";
        resetMessage.className = "";
    }
}

function hideResetModal() {
    if (resetModal) resetModal.hidden = true;
}

forgotLink?.addEventListener("click", (e) => {
    e.preventDefault();
    openResetModal();
});

closeResetModal?.addEventListener("click", hideResetModal);
resetModal?.addEventListener("click", (e) => {
    if (e.target === resetModal) hideResetModal();
});

sendResetOtpBtn?.addEventListener("click", async () => {
    const email = document.getElementById("resetEmail")?.value.trim();
    if (!email) {
        resetMessage.className = "error";
        resetMessage.textContent = "Enter your registered email first.";
        return;
    }

    sendResetOtpBtn.disabled = true;
    sendResetOtpBtn.textContent = "Sending...";

    try {
        const response = await fetch(`${API_BASE_URL}/otp/send`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, purpose: "reset" })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not send reset OTP.");
        }
        resetMessage.className = "success";
        resetMessage.textContent = data.message || "OTP sent to your email.";
    } catch (err) {
        resetMessage.className = "error";
        resetMessage.textContent = err instanceof TypeError
            ? "Cannot reach the DHARA server."
            : err.message;
    } finally {
        sendResetOtpBtn.disabled = false;
        sendResetOtpBtn.textContent = "Send OTP";
    }
});

resetForm?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const email = document.getElementById("resetEmail")?.value.trim();
    const otp = document.getElementById("resetOtp")?.value.trim();
    const newPassword = document.getElementById("resetNewPassword")?.value;

    if (!email || !otp || !newPassword) {
        resetMessage.className = "error";
        resetMessage.textContent = "Please fill in all fields.";
        return;
    }

    resetSubmitBtn.disabled = true;
    resetSubmitBtn.textContent = "Resetting...";

    try {
        const response = await fetch(`${API_BASE_URL}/auth/reset-password`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, otp, newPassword })
        });
        const data = await response.json().catch(() => ({}));
        if (!response.ok || !data.success) {
            throw new Error(data.message || "Could not reset password.");
        }
        resetMessage.className = "success";
        resetMessage.textContent = data.message || "Password reset successful!";
        resetForm.reset();
        setTimeout(() => {
            hideResetModal();
            message.className = "success";
            message.textContent = "Password updated! Please log in with your new password.";
        }, 1200);
    } catch (err) {
        resetMessage.className = "error";
        resetMessage.textContent = err instanceof TypeError
            ? "Cannot reach the DHARA server."
            : err.message;
    } finally {
        resetSubmitBtn.disabled = false;
        resetSubmitBtn.textContent = "Reset Password";
    }
});
