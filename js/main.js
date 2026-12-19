const isLocalFrontend = window.location.protocol === "file:"
    || ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
const API_BASE_URL = window.DHARA_API_BASE_URL || (isLocalFrontend
    ? `http://${window.location.hostname || "localhost"}:5000/api`
    : `${window.location.origin}/api`);

window.addEventListener("load", () => {
    attachContactForm();

    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition(
            (position) => getWeather(position.coords.latitude, position.coords.longitude),
            () => loadIpFallbackWeather(),
            { timeout: 8000, maximumAge: 60000 }
        );
    } else {
        loadIpFallbackWeather();
    }
});

async function loadIpFallbackWeather() {
    try {
        const res = await fetch("https://ipapi.co/json/");
        const data = await res.json();
        if (!data.latitude || !data.longitude) {
            throw new Error("Location unavailable");
        }
        await getWeather(Number(data.latitude), Number(data.longitude));
    } catch {
        setWeatherText("weatherLocation", "Enable location for live weather");
        setWeatherText("condition", "Weather unavailable");
    }
}

async function getWeather(lat, lon) {
    try {
        const response = await fetch(
            `${API_BASE_URL}/weather/current?lat=${encodeURIComponent(lat)}&lon=${encodeURIComponent(lon)}`
        );
        const payload = await response.json();
        const data = payload.data;

        if (!response.ok || !payload.success || !data?.main || !data.weather?.length) {
            throw new Error(payload.message || "Weather unavailable");
        }

        const temp = Math.round(data.main.temp);
        const humidity = Number(data.main.humidity || 0);
        const windKmh = Math.round(Number(data.wind?.speed || 0) * 3.6);
        const condition = data.weather[0].main;

        setWeatherText("weatherLocation", data.name || "Your Location");
        setWeatherHtml("temperature", `${temp}<sup>°C</sup>`);
        setWeatherText("condition", condition);
        setWeatherText("humidity", `${humidity}%`);
        setWeatherText("wind", `${windKmh} km/h`);

        updateHeroCropHint(temp, humidity, condition);
    } catch (err) {
        console.error("Weather error:", err);
        setWeatherText("weatherLocation", "Weather unavailable");
        setWeatherText("condition", "Check connection");
    }
}

function updateHeroCropHint(temp, humidity, condition) {
    const cond = (condition || "").toLowerCase();
    let suggestion = "Wheat / Mustard";
    if (cond.includes("rain") || humidity >= 75) {
        suggestion = "Rice / Sugarcane";
    } else if (temp >= 28 && humidity < 65) {
        suggestion = "Cotton / Maize";
    } else if (temp >= 20 && temp <= 30) {
        suggestion = "Soybean / Maize";
    }
    setWeatherText("recommendedCrop", suggestion);
}

function attachContactForm() {
    const form = document.getElementById("contactForm");
    const status = document.getElementById("contactStatus");
    const submitBtn = document.getElementById("contactSubmitBtn");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        const name = document.getElementById("name")?.value.trim();
        const email = document.getElementById("email")?.value.trim();
        const message = document.getElementById("message")?.value.trim();

        if (!name || !email || !message) {
            if (status) {
                status.className = "contact-status error";
                status.textContent = "Please fill in all fields.";
            }
            return;
        }

        if (submitBtn) {
            submitBtn.disabled = true;
            submitBtn.textContent = "Sending...";
        }

        try {
            const response = await fetch(`${API_BASE_URL}/contact`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ name, email, message })
            });
            const data = await response.json().catch(() => ({}));
            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not send message.");
            }
            if (status) {
                status.className = "contact-status success";
                status.textContent = data.message || "Message sent successfully!";
            }
            form.reset();
        } catch (err) {
            if (status) {
                status.className = "contact-status error";
                status.textContent = err instanceof TypeError
                    ? "Cannot reach the DHARA server right now."
                    : err.message;
            }
        } finally {
            if (submitBtn) {
                submitBtn.disabled = false;
                submitBtn.textContent = "Send Message";
            }
        }
    });
}

function setWeatherText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function setWeatherHtml(id, value) {
    const element = document.getElementById(id);
    if (element) element.innerHTML = value;
}
