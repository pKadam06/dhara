// =============================
// DHARA REGISTER
// =============================

const form = document.getElementById("registerForm");
const registerBtn = document.getElementById("registerBtn");
const message = document.getElementById("message");
const otpStatus = document.getElementById("otpStatus");
const sendOtpBtn = document.getElementById("sendOtpBtn");
const locationBtn = document.getElementById("locationBtn");
const password = document.getElementById("password");
const confirmPassword = document.getElementById("confirmPassword");
const togglePassword = document.getElementById("togglePassword");
const toggleConfirm = document.getElementById("toggleConfirm");
const googleRegisterBtn = document.getElementById("googleRegisterBtn");

googleRegisterBtn?.addEventListener("click", () => {
    googleRegisterBtn.disabled = true;
    googleRegisterBtn.textContent = "Connecting to Google...";
    window.location.href = `${API_BASE_URL}/auth/google`;
});

window.addEventListener("pageshow", () => {
    if (!googleRegisterBtn) return;
    googleRegisterBtn.disabled = false;
    googleRegisterBtn.innerHTML = '<i class="fa-brands fa-google"></i> Continue with Google';
});

const isLocalFrontend = window.location.protocol === "file:"
    || ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
const API_BASE_URL = window.DHARA_API_BASE_URL || (isLocalFrontend
    ? `http://${window.location.hostname || "localhost"}:5000/api`
    : `${window.location.origin}/api`);

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
let verifiedEmailToken = null;
let verifiedEmailAddress = null;
let otpCooldownTimer = null;

function setMessage(text, type) {
    message.className = type;
    message.textContent = text;
}

function setOtpStatus(text, type) {
    if (otpStatus) {
        otpStatus.className = `otp-status ${type}`;
        otpStatus.textContent = text;
    }
    setMessage(text, type);
}

// =============================
// SHOW / HIDE PASSWORD
// =============================

togglePassword?.addEventListener("click", () => {
    if (password.type === "password") {
        password.type = "text";
        togglePassword.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        password.type = "password";
        togglePassword.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
});

toggleConfirm?.addEventListener("click", () => {
    if (confirmPassword.type === "password") {
        confirmPassword.type = "text";
        toggleConfirm.innerHTML = '<i class="fa-solid fa-eye-slash"></i>';
    } else {
        confirmPassword.type = "password";
        toggleConfirm.innerHTML = '<i class="fa-solid fa-eye"></i>';
    }
});

// Clear cached verification token if user changes email
document.getElementById("email")?.addEventListener("input", () => {
    verifiedEmailToken = null;
    verifiedEmailAddress = null;
});

// =============================
// REGISTER
// =============================

form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fullName = document.getElementById("fullName").value.trim();
    const email = document.getElementById("email").value.trim().toLowerCase();
    const phone = document.getElementById("phone").value.trim();
    const otp = document.getElementById("otp").value.trim();
    const state = document.getElementById("state").value.trim();
    const district = document.getElementById("district").value.trim();
    const village = document.getElementById("village").value.trim();
    const userPassword = password.value;
    const confirm = confirmPassword.value;
    const terms = document.getElementById("terms").checked;

    if (!fullName || !email || !phone || !state || !district || !village || !userPassword || !confirm) {
        setMessage("Please fill all fields.", "error");
        return;
    }

    if (!EMAIL_PATTERN.test(email)) {
        setMessage("Please enter a valid email address.", "error");
        return;
    }

    if (!/^[+\d\s-]{8,15}$/.test(phone)) {
        setMessage("Please enter a valid phone number.", "error");
        return;
    }

    if (userPassword.length < 6) {
        setMessage("Password must be at least 6 characters long.", "error");
        return;
    }

    if (userPassword !== confirm) {
        setMessage("Passwords do not match.", "error");
        return;
    }

    if (!terms) {
        setMessage("Please accept Terms & Conditions.", "error");
        return;
    }

    const hasCachedToken = Boolean(verifiedEmailToken && verifiedEmailAddress === email);
    if (!hasCachedToken && !/^\d{4,8}$/.test(otp)) {
        setMessage("Enter the OTP sent to your email.", "error");
        return;
    }

    registerBtn.disabled = true;
    registerBtn.textContent = "Creating Account...";

    try {
        let verificationToken = hasCachedToken ? verifiedEmailToken : null;

        if (!verificationToken) {
            const verifyResponse = await fetch(`${API_BASE_URL}/otp/verify`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ email, otp, purpose: "register" })
            });
            const verifyData = await verifyResponse.json().catch(() => ({}));

            if (!verifyResponse.ok || !verifyData.success || !verifyData.verificationToken) {
                throw new Error(verifyData.message || "Invalid or expired OTP.");
            }

            verificationToken = verifyData.verificationToken;
            verifiedEmailToken = verificationToken;
            verifiedEmailAddress = email;
        }

        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                fullName,
                email,
                password: userPassword,
                phone,
                state,
                district,
                village,
                verificationToken
            })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Registration failed.");
        }

        verifiedEmailToken = null;
        verifiedEmailAddress = null;
        setMessage("Registration Successful! Redirecting to login...", "success");
        form.reset();

        setTimeout(() => {
            window.location.href = "login.html";
        }, 1200);
    } catch (error) {
        setMessage(
            error instanceof TypeError
                ? "Cannot reach the DHARA server. Check that the backend is running."
                : error.message,
            "error"
        );
    } finally {
        registerBtn.disabled = false;
        registerBtn.textContent = "Create Account";
    }
});

// =====================
// SEND OTP (with cooldown)
// =====================

function startOtpCooldown(seconds = 30) {
    if (otpCooldownTimer) clearInterval(otpCooldownTimer);
    let remaining = seconds;
    sendOtpBtn.disabled = true;
    sendOtpBtn.textContent = `Resend (${remaining}s)`;

    otpCooldownTimer = setInterval(() => {
        remaining -= 1;
        if (remaining <= 0) {
            clearInterval(otpCooldownTimer);
            otpCooldownTimer = null;
            sendOtpBtn.disabled = false;
            sendOtpBtn.textContent = "Send OTP";
        } else {
            sendOtpBtn.textContent = `Resend (${remaining}s)`;
        }
    }, 1000);
}

sendOtpBtn?.addEventListener("click", async () => {
    const email = document.getElementById("email").value.trim().toLowerCase();

    if (!email || !EMAIL_PATTERN.test(email)) {
        setOtpStatus("Enter a valid email address first.", "error");
        return;
    }

    sendOtpBtn.disabled = true;
    sendOtpBtn.textContent = "Sending...";
    setOtpStatus("Sending OTP to your email...", "pending");

    try {
        const response = await fetch(`${API_BASE_URL}/otp/send`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email, purpose: "register" })
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok || !data.success) {
            throw new Error(data.message || "Failed to send OTP.");
        }

        verifiedEmailToken = null;
        verifiedEmailAddress = null;
        setOtpStatus(data.message || "OTP sent to your email!", "success");
        startOtpCooldown(30);
    } catch (err) {
        setOtpStatus(
            err instanceof TypeError
                ? "Cannot reach the DHARA server. Check that the backend is running."
                : (err.message || "Failed to send OTP."),
            "error"
        );
        sendOtpBtn.disabled = false;
        sendOtpBtn.textContent = "Send OTP";
    }
});

// =====================
// GEOLOCATION AUTOFILL
// =====================

locationBtn?.addEventListener("click", () => {
    if (!navigator.geolocation) {
        setMessage("Geolocation is not supported in your browser.", "error");
        return;
    }

    locationBtn.disabled = true;
    locationBtn.textContent = "Detecting location...";

    navigator.geolocation.getCurrentPosition(
        fillLocation,
        locationError,
        { timeout: 10000 }
    );
});

function locationError(error) {
    setMessage(error?.message || "Unable to access your location.", "error");
    if (locationBtn) {
        locationBtn.disabled = false;
        locationBtn.textContent = "📍 Use My Current Location";
    }
}

async function fillLocation(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;

    try {
        const response = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`
        );
        const data = await response.json();
        const address = data.address || {};

        document.getElementById("state").value = address.state || "";
        document.getElementById("district").value =
            address.state_district || address.county || "";
        document.getElementById("village").value =
            address.village || address.town || address.city || "";
        setMessage("Location filled! You can edit it if needed.", "success");
    } catch {
        setMessage("Unable to fetch address details. Please enter them manually.", "error");
    } finally {
        if (locationBtn) {
            locationBtn.disabled = false;
            locationBtn.textContent = "📍 Use My Current Location";
        }
    }
}
