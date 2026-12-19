# DHARA — AI-Powered Smart Agriculture Platform

DHARA helps Indian farmers with real-time weather, AI crop recommendations, soil health cards, fertilizer calculations, crop disease detection, live mandi market prices, government schemes, a farming community forum, and an AI chat assistant.

## Project Structure

- `index.html`, `login.html`, `register.html`, `dashboard.html` — Frontend pages
- `css/` — Stylesheets (`style.css`, `auth.css`, `dashboard.css`)
- `js/` — Client scripts (`main.js`, `login.js`, `register.js`, `dashboard.js`)
- `backend/server.js` — Express API & safe static server
- `backend/routes/` — `auth`, `otpRoutes`, `ai`, `weather`, `market`, `sensor`, `community`, `contact`
- `backend/models/` — Mongoose models (`user`, `Otp`, `CommunityPost`, `ContactMessage`)
- `backend/middleware/authMiddleware.js` — JWT authentication middleware
- `backend/utils/` — OTP generator & Arduino serial NPK listener

## Setup & Local Run

1. Install backend dependencies:
   ```bash
   npm run install:backend
   ```
2. Copy `backend/.env.example` to `backend/.env` and fill in your credentials.
3. Start the server:
   ```bash
   npm start
   ```
4. Open `http://localhost:5000` in your browser.

## Environment Variables (`backend/.env`)

See [`backend/.env.example`](backend/.env.example) for the complete list:
- `PORT` (default `5000`)
- `JWT_SECRET`, `SESSION_SECRET`
- `MONGO_URI`
- `EMAIL_USER`, `EMAIL_PASS` (Gmail app password for OTP & contact emails)
- `GEMINI_API_KEY`, `GEMINI_MODEL` (defaults to `gemini-3.8-flash`)
- `OPENWEATHER_API_KEY`
- `DATA_GOV_KEY` (optional override for mandi prices)
- `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
- `FRONTEND_URL`, `CORS_ORIGINS`
- `ARDUINO_PORT`, `DISABLE_SERIAL`

## Security Notes

- Static file serving is restricted strictly to `css/`, `js/`, `images/`, and the four public HTML pages (`.env` and `backend/` are never exposed over HTTP).
- Never commit `backend/.env` to version control.

## Hardware Sensor Support (Local & Deployed)

DHARA supports **three** ways to read live soil sensor data:

1. **USB Web Serial (recommended for deployed HTTPS site & localhost):**
   - Open the dashboard in desktop **Chrome** or **Edge**.
   - Pick your baud rate (`9600` for Arduino Uno/Nano, `115200` for ESP32/NodeMCU) and click **Connect Sensor**.
   - Click **Disconnect Sensor** when unplugging so the port is released cleanly.
2. **Backend USB Serial (local PC only):**
   - Set `ARDUINO_PORT=COM3` (or leave blank for auto-detection of Arduino/CH340/CP210x/FTDI USB serial devices).
   - On cloud hosting, set `DISABLE_SERIAL=true`.
3. **Wi-Fi IoT Push (ESP32 / NodeMCU / remote bridge):**
   - Send JSON to `POST /api/sensor/reading`:
     ```json
     { "n": 55, "p": 27, "k": 42, "ph": 6.5, "moisture": 60 }
     ```
   - Optional security: set `SENSOR_API_KEY` in env and send header `x-sensor-key: <your-key>`.

Supported serial line formats:
- CSV: `DATA,52,28,41` or `DATA,52,28,41,6.4,58` (N, P, K, optional pH, optional moisture)
- JSON: `{"n":60,"p":30,"k":45,"ph":6.8,"moisture":62}`
- Shorthand: `N:48 P:25 K:39 pH:6.2 Moisture:50`
- Multi-line labeled: `Nitrogen: 70`, `Phosphorus: 35`, `Potassium: 55`, optional `pH: 7.1`, optional `Soil Moisture: 44`

## Free Deployment on Render

1. Push this folder to a **GitHub** repository (`.gitignore` already excludes `backend/.env` and `node_modules/`).
2. Sign in to [render.com](https://render.com) (free tier, no credit card required).
3. Click **New → Blueprint** and select your repo — Render reads [`render.yaml`](render.yaml) automatically.
4. Fill in the environment variables (`MONGO_URI`, `EMAIL_USER`, `EMAIL_PASS`, `GEMINI_API_KEY`, `OPENWEATHER_API_KEY`, `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, plus `GOOGLE_CALLBACK_URL`, `FRONTEND_URL`, and `CORS_ORIGINS` using your new `https://<your-app>.onrender.com` URL).
5. Add `https://<your-app>.onrender.com/api/auth/google/callback` to **Authorized redirect URIs** in Google Cloud Console.
