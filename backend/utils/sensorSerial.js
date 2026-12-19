let SerialPort = null;
let ReadlineParser = null;

try {
    ({ SerialPort } = require("serialport"));
    ({ ReadlineParser } = require("@serialport/parser-readline"));
} catch {
    // Optional native dependency may not be installed in cloud environments.
}

const BAUD_RATE = Number(process.env.ARDUINO_BAUD_RATE) || 9600;
const EXPLICIT_PORT = process.env.ARDUINO_PORT?.trim() || "";

let latestReading = {
    n: null,
    p: null,
    k: null,
    ph: null,
    moisture: null,
    source: null,
    updatedAt: null,
    connected: false
};
let serialReading = { n: null, p: null, k: null, ph: null, moisture: null };
let activePortName = null;

function clearReading() {
    latestReading = {
        n: null,
        p: null,
        k: null,
        ph: null,
        moisture: null,
        source: null,
        updatedAt: null,
        connected: false
    };
    serialReading = { n: null, p: null, k: null, ph: null, moisture: null };
    activePortName = null;
}

function toFiniteOrNull(value) {
    if (value === null || value === undefined || value === "") return null;
    const num = Number(value);
    return Number.isFinite(num) ? num : null;
}

function saveReading(n, p, k, ph = null, moisture = null, source = "serial") {
    const numN = toFiniteOrNull(n);
    const numP = toFiniteOrNull(p);
    const numK = toFiniteOrNull(k);
    if (numN === null || numP === null || numK === null) return null;

    latestReading = {
        n: numN,
        p: numP,
        k: numK,
        ph: toFiniteOrNull(ph),
        moisture: toFiniteOrNull(moisture),
        source,
        updatedAt: new Date().toISOString(),
        connected: true
    };
    console.log("📡 Sensor reading:", latestReading);
    return latestReading;
}

function parseSerialLine(rawLine) {
    const line = String(rawLine || "").trim();
    if (!line) return null;

    // 1. JSON format: {"n":45,"p":22,"k":38,"ph":6.5,"moisture":55}
    if (line.startsWith("{") && line.endsWith("}")) {
        try {
            const obj = JSON.parse(line);
            const n = obj.n ?? obj.N ?? obj.nitrogen ?? obj.Nitrogen;
            const p = obj.p ?? obj.P ?? obj.phosphorus ?? obj.Phosphorus;
            const k = obj.k ?? obj.K ?? obj.potassium ?? obj.Potassium;
            const ph = obj.ph ?? obj.pH ?? obj.PH ?? null;
            const moisture = obj.moisture ?? obj.Moisture ?? obj.humidity ?? null;
            return saveReading(n, p, k, ph, moisture, "serial");
        } catch {
            return null;
        }
    }

    // 2. CSV format: DATA,n,p,k[,ph[,moisture]]
    if (line.toUpperCase().startsWith("DATA,")) {
        const parts = line.split(",");
        if (parts.length >= 4 && parts.length <= 6) {
            const values = parts.slice(1).map((item) => item.trim());
            return saveReading(values[0], values[1], values[2], values[3] ?? null, values[4] ?? null, "serial");
        }
        return null;
    }

    // 3. Inline shorthand: N:45 P:22 K:38 (or N=45, P=22, K=38)
    const inlineN = line.match(/\bN\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    const inlineP = line.match(/\bP\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    const inlineK = line.match(/\bK\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    if (inlineN && inlineP && inlineK) {
        const inlinePh = line.match(/\bpH\s*[:=]\s*(\d+(?:\.\d+)?)/i);
        const inlineMoist = line.match(/\b(?:moisture|moist|m)\s*[:=]\s*(\d+(?:\.\d+)?)/i);
        return saveReading(
            inlineN[1],
            inlineP[1],
            inlineK[1],
            inlinePh ? inlinePh[1] : null,
            inlineMoist ? inlineMoist[1] : null,
            "serial"
        );
    }

    // 4. Multi-line labeled format: Nitrogen: 45 / Phosphorus: 22 / Potassium: 38 / pH: 6.5 / Moisture: 55
    const match = line.match(/^(Nitrogen|Phosphorus|Potassium|pH|Soil\s*Moisture|Moisture)\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    if (!match) return null;

    const rawKey = match[1].toLowerCase().replace(/\s+/g, "");
    const key = {
        nitrogen: "n",
        phosphorus: "p",
        potassium: "k",
        ph: "ph",
        moisture: "moisture",
        soilmoisture: "moisture"
    }[rawKey];

    if (!key) return null;
    serialReading[key] = Number(match[2]);
    if ([serialReading.n, serialReading.p, serialReading.k].every((value) => value !== null)) {
        const saved = saveReading(
            serialReading.n,
            serialReading.p,
            serialReading.k,
            serialReading.ph,
            serialReading.moisture,
            "serial"
        );
        serialReading = { n: null, p: null, k: null, ph: null, moisture: null };
        return saved;
    }
    return null;
}

async function detectArduinoPort() {
    if (EXPLICIT_PORT) return EXPLICIT_PORT;
    if (!SerialPort?.list) return null;

    try {
        const ports = await SerialPort.list();
        const likely = ports.find((port) => {
            const meta = `${port.manufacturer || ""} ${port.friendlyName || ""} ${port.path || ""}`.toLowerCase();
            return /arduino|ch340|cp210|ftdi|usb serial|silicon labs|wch/.test(meta);
        });
        return likely ? likely.path : null;
    } catch {
        return null;
    }
}

async function startSensorListener() {
    if (process.env.DISABLE_SERIAL === "true" || !SerialPort || !ReadlineParser) {
        console.log("ℹ️ Serial sensor listener disabled (use browser Web Serial or POST /api/sensor/reading).");
        clearReading();
        return;
    }

    const portName = await detectArduinoPort();
    if (!portName) {
        console.log("ℹ️ No Arduino USB serial port detected. You can plug one in and use Connect Sensor in the browser.");
        clearReading();
        return;
    }

    try {
        const port = new SerialPort({ path: portName, baudRate: BAUD_RATE, autoOpen: true });
        const parser = port.pipe(new ReadlineParser({ delimiter: "\n" }));

        port.on("open", () => {
            activePortName = portName;
            console.log(`✅ Arduino connected on ${portName} @ ${BAUD_RATE} baud`);
            clearReading();
            activePortName = portName;
        });

        port.on("error", (err) => {
            console.log(`⚠️ Arduino serial unavailable (${portName}): ${err.message}`);
            clearReading();
        });

        port.on("close", () => {
            clearReading();
        });

        parser.on("data", (line) => {
            parseSerialLine(String(line).trim());
        });
    } catch (err) {
        console.log(`⚠️ Could not open Arduino port (${portName}): ${err.message}`);
        clearReading();
    }
}

function getLatestReading() {
    return latestReading;
}

function getSensorStatus() {
    return {
        serialEnabled: process.env.DISABLE_SERIAL !== "true" && Boolean(SerialPort),
        activePort: activePortName,
        connected: latestReading.connected,
        source: latestReading.source,
        updatedAt: latestReading.updatedAt
    };
}

module.exports = { startSensorListener, getLatestReading, getSensorStatus, parseSerialLine, saveReading };
