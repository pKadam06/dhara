// =============================
// DHARA DASHBOARD
// =============================

const isLocalFrontend = window.location.protocol === "file:"
    || ["localhost", "127.0.0.1", "::1"].includes(window.location.hostname);
const API_BASE_URL = window.DHARA_API_BASE_URL || (isLocalFrontend
    ? `http://${window.location.hostname || "localhost"}:5000/api`
    : `${window.location.origin}/api`);

function getStoredToken() {
    return localStorage.getItem("dharaToken") || sessionStorage.getItem("dharaToken") || "";
}

function getStoredUser() {
    try {
        const raw = localStorage.getItem("dharaUser") || sessionStorage.getItem("dharaUser");
        return raw ? JSON.parse(raw) : null;
    } catch {
        return null;
    }
}

function authHeaders(extra = {}) {
    const token = getStoredToken();
    return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra };
}

const translations = {
    en: {
        welcomeBack: "Welcome Back 👋",
        dashboard: "Dashboard",
        weather: "Weather",
        cropRecommendation: "Crop Recommendation",
        soilHealth: "Soil Health",
        fertilizerCalculator: "Fertilizer Calculator",
        govtSchemes: "Govt Schemes",
        diseaseDetection: "Disease Detection",
        marketPrices: "Market Prices",
        aiAssistant: "AI Assistant",
        logout: "Logout",
        rainProbability: "Rain Probability:",
        moisture: "Moisture:",
        aiAdvice: "AI Advice",
        confidence: "Confidence",
        alternative: "Alternative",
        farmAlerts: "Farm Alerts",
        liveWeather: "Live Weather",
        detectingLocation: "Detecting location...",
        humidity: "Humidity",
        wind: "Wind",
        soilSensor: "Soil Sensor",
        connectSensor: "Connect Sensor",
        fertilizerText: "Enter your soil NPK values or connect the sensor.",
        nitrogenLabel: "Nitrogen (N)",
        phosphorusLabel: "Phosphorus (P)",
        potassiumLabel: "Potassium (K)",
        areaLabel: "Area (Acres)",
        calculateRecommendation: "Calculate Recommendation",
        waitingForCalculation: "Waiting for calculation...",
        soilHealthAnalysis: "Soil Health Analysis",
        uploadCropImage: "Upload crop image",
        detectDisease: "Detect Disease",
        todayMarketPrices: "Today's Market Prices",
        loadingPrices: "Loading prices...",
        cropRecommendationText: "Enter your soil nutrients and weather conditions to receive the best crop recommendations for your farm.",
        temperatureLabel: "Temperature (°C)",
        humidityLabel: "Humidity (%)",
        rainfallLabel: "Rainfall (mm)",
        soilPHLabel: "Soil pH",
        predictCrops: "Predict Crops",
        topCropRecommendations: "Top Crop Recommendations",
        topCropDescription: "DHARA analyzes soil nutrients and weather to recommend the most suitable crops.",
        waitingForPrediction: "Waiting for Prediction",
        enterValuesAndClick: "Enter all values and click",
        askDharaAi: "Ask DHARA AI",
        askAi: "Ask AI",
        waitingAnswer: "Waiting...",
        chatPlaceholder: "Ask anything about farming...",
        community: "Community",
        communityIntro: "Ask questions, share farm experience, and get practical advice from growers in your network.",
        sharePost: "Share Post",
        communityAll: "All",
        communityCrops: "Crops",
        communityPest: "Pest Control",
        communityEquipment: "Equipment & Tools",
        communityGeneral: "General Chat",
        communityPostTitle: "Post title",
        communityPostMessage: "Share your farming experience or ask a question...",
    },
    hi: {
        welcomeBack: "वापस स्वागत है 👋",
        dashboard: "डैशबोर्ड",
        weather: "मौसम",
        cropRecommendation: "फसल सिफारिश",
        soilHealth: "मिट्टी स्वास्थ्य",
        fertilizerCalculator: "उर्वरक कैलकुलेटर",
        govtSchemes: "सरकारी योजनाएँ",
        diseaseDetection: "रोग पहचान",
        marketPrices: "बाज़ार कीमतें",
        aiAssistant: "एआई सहायक",
        logout: "लॉगआउट",
        rainProbability: "बारिश की संभावना:",
        moisture: "नमी:",
        aiAdvice: "एआई सलाह",
        confidence: "विश्वास",
        alternative: "वैकल्पिक",
        farmAlerts: "खेती अलर्ट",
        liveWeather: "लाइव मौसम",
        detectingLocation: "स्थान पता किया जा रहा है...",
        humidity: "नमी",
        wind: "हवा",
        soilSensor: "मिट्टी सेंसर",
        connectSensor: "सेंसर कनेक्ट करें",
        fertilizerText: "अपनी मिट्टी के NPK मान दर्ज करें या सेंसर कनेक्ट करें।",
        nitrogenLabel: "नाइट्रोजन (N)",
        phosphorusLabel: "फॉस्फोरस (P)",
        potassiumLabel: "पोटेशियम (K)",
        areaLabel: "क्षेत्र (एकड़)",
        calculateRecommendation: "सिफारिश गणना करें",
        waitingForCalculation: "गणना का इंतजार...",
        soilHealthAnalysis: "मिट्टी स्वास्थ्य विश्लेषण",
        uploadCropImage: "फसल की तस्वीर अपलोड करें",
        detectDisease: "रोग पहचानें",
        todayMarketPrices: "आज की बाजार कीमतें",
        loadingPrices: "कीमतें लोड हो रही हैं...",
        cropRecommendationText: "अपनी मिट्टी और मौसम की स्थिति दर्ज करें ताकि सबसे अच्छी फसल सिफारिश मिल सके।",
        temperatureLabel: "तापमान (°C)",
        humidityLabel: "नमी (%)",
        rainfallLabel: "बारिश (mm)",
        soilPHLabel: "मिट्टी pH",
        predictCrops: "फसल भविष्यवाणी",
        topCropRecommendations: "टॉप फसल सिफारिशें",
        topCropDescription: "DHARA मिट्टी के पोषक तत्व और मौसम का विश्लेषण करके सबसे उपयुक्त फसल सुझाता है।",
        waitingForPrediction: "भविष्यवाणी का इंतजार",
        enterValuesAndClick: "सभी मान दर्ज करें और क्लिक करें",
        askDharaAi: "DHARA AI से पूछें",
        askAi: "एआई पूछें",
        waitingAnswer: "प्रतीक्षा...",
        chatPlaceholder: "खेती के बारे में कुछ भी पूछें...",
        community: "समुदाय",
        communityIntro: "प्रश्न पूछें, कृषि अनुभव साझा करें और अपने नेटवर्क के किसानों से व्यावहारिक सलाह पाएं।",
        sharePost: "पोस्ट साझा करें",
        communityAll: "सभी",
        communityCrops: "फसल",
        communityPest: "कीट नियंत्रण",
        communityEquipment: "उपकरण और टूल्स",
        communityGeneral: "सामान्य चैट",
        communityPostTitle: "पोस्ट शीर्षक",
        communityPostMessage: "अपना कृषि अनुभव साझा करें या प्रश्न पूछें...",
    },
    te: {
        welcomeBack: "మళ్లీ స్వాగతం 👋",
        dashboard: "డాష్‌బోర్డ్",
        weather: "వాతావరణం",
        cropRecommendation: "పంట సిఫార్సు",
        soilHealth: "మట్టి ఆరోగ్యం",
        fertilizerCalculator: "రసాయన గణన",
        govtSchemes: "ప్రభుత్వ పథకాలు",
        diseaseDetection: "వ్యాధి గుర్తింపు",
        marketPrices: "మార్కెట్ ధరలు",
        aiAssistant: "AI సహాయకుడు",
        logout: "లాగ్‌ఆఫ్",
        rainProbability: "వర్షపు అవకాశం:",
        moisture: "తేమ:",
        aiAdvice: "AI సలహా",
        confidence: "నమ్మకం",
        alternative: "ఓప్షన్",
        farmAlerts: "ఫార్మ్ అలర్ట్స్",
        liveWeather: "Live వాతావరణం",
        detectingLocation: "స్థానం గుర్తిస్తోంది...",
        humidity: "తేమ",
        wind: "గాలి",
        soilSensor: "మట్టి సెన్సార్",
        connectSensor: "సెన్సార్ కనెక్ట్ చేయండి",
        fertilizerText: "మీ మట్టిలో NPK విలువలు నమోదు చేయండి లేదా సెన్సార్‌ను కనెక్ట్ చేయండి.",
        nitrogenLabel: "నైట్రోజన్ (N)",
        phosphorusLabel: "ఫాస్పరస్ (P)",
        potassiumLabel: "పొటాషియం (K)",
        areaLabel: "ప్రాంతం (ఎకరాలు)",
        calculateRecommendation: "సిఫార్సు గణించండి",
        waitingForCalculation: "గణన కోసం వేచి ఉంది...",
        soilHealthAnalysis: "మట్టి ఆరోగ్య విశ్లేషణ",
        uploadCropImage: "పంట చిత్రాన్ని అప్‌లోడ్ చేయండి",
        detectDisease: "వ్యాధిని గుర్తించండి",
        todayMarketPrices: "ఈరోజు మార్కెట్ ధరలు",
        loadingPrices: "ధరలు లోడ్ అవుతున్నాయి...",
        cropRecommendationText: "మీ మట్టి మరియు వాతావరణ పరిస్థితులను నమోదు చేసి ఉత్తమ పంట సిఫార్సును పొందండి.",
        temperatureLabel: "ఉష్ణోగ్రత (°C)",
        humidityLabel: "తేమ (%)",
        rainfallLabel: "వర్షం (mm)",
        soilPHLabel: "మట్టి pH",
        predictCrops: "పంటలను అంచనా వేయండి",
        topCropRecommendations: "అత్యుత్తమ పంట సిఫార్సులు",
        topCropDescription: "DHARA మీ మట్టి పోషకాలు మరియు వాతావరణాన్ని విశ్లేషించి ఉత్తమ పంటను సిఫార్సు చేస్తుంది.",
        waitingForPrediction: "అంచనా కోసం వేచి ఉంది",
        enterValuesAndClick: "అన్ని విలువలు నమోదు చేసి క్లిక్ చేయండి",
        askDharaAi: "DHARA AIని అడగండి",
        askAi: "AI అడగండి",
        waitingAnswer: "వేచి ఉంది...",
        chatPlaceholder: "పంట గురించి ఏమైనా అడగండి...",
        community: "కమ్యూనిటీ",
        communityIntro: "ప్రశ్నలు అడగండి, మట్టిని మరియు పంట అనుభవాలను పంచుకోండి, మరియు మీ నెట్వర్క్‌లో ఉన్న రైతుల నుండి ప్రాక్టికల్ సలహాలు పొందండి.",
        sharePost: "పోస్ట్ షేర్ చేయండి",
        communityAll: "అన్ని",
        communityCrops: "పంటలు",
        communityPest: "పురుగుల నియంత్రణ",
        communityEquipment: "సామాగ్రి & సాధనాలు",
        communityGeneral: "సాధారణ చాట్",
        communityPostTitle: "పోస్ట్ శీర్షిక",
        communityPostMessage: "మీ వ్యవసాయ అనుభవాన్ని పంచుకోండి లేదా ప్రశ్న అడగండి...",
    },
    mr: {
        welcomeBack: "परत आपले स्वागत आहे 👋",
        dashboard: "डॅशबोर्ड",
        weather: "हवामान",
        cropRecommendation: "पीक शिफारस",
        soilHealth: "मातीची गुणवत्ता",
        fertilizerCalculator: "खते कॅल्क्युलेटर",
        govtSchemes: "सरकारी योजना",
        diseaseDetection: "रोग ओळख",
        marketPrices: "बाजार भाव",
        aiAssistant: "AI सहाय्यक",
        logout: "लॉगआउट",
        rainProbability: "पाऊस संभाव्यता:",
        moisture: "आर्द्रता:",
        aiAdvice: "AI सल्ला",
        confidence: "विश्वास",
        alternative: "पर्यायी",
        farmAlerts: "शेत अलर्ट",
        liveWeather: "Live हवामान",
        detectingLocation: "स्थान शोधत आहे...",
        humidity: "आर्द्रता",
        wind: "वारा",
        soilSensor: "माती सेंसर",
        connectSensor: "सेंसर जोडा",
        fertilizerText: "मातीचे NPK मूल्य प्रविष्ट करा किंवा सेंसर जोडा.",
        nitrogenLabel: "नायट्रोजन (N)",
        phosphorusLabel: "फॉस्फरस (P)",
        potassiumLabel: "पोटॅशियम (K)",
        areaLabel: "क्षेत्र (एकर)",
        calculateRecommendation: "शिफारस काढा",
        waitingForCalculation: "गणनाची प्रतिक्षा...",
        soilHealthAnalysis: "माती आरोग्य विश्लेषण",
        uploadCropImage: "पीक चित्र अपलोड करा",
        detectDisease: "रोग ओळखा",
        todayMarketPrices: "आजचे बाजार भाव",
        loadingPrices: "भाव लोड होत आहेत...",
        cropRecommendationText: "मातीचे पोषक घटक आणि हवामानाचा विचार करून सर्वोत्तम पीक शिफारस मिळवा.",
        temperatureLabel: "तापमान (°C)",
        humidityLabel: "आर्द्रता (%)",
        rainfallLabel: "पाऊस (mm)",
        soilPHLabel: "माती pH",
        predictCrops: "पीक अंदाज करा",
        topCropRecommendations: "सर्वोत्तम पीक शिफारसी",
        topCropDescription: "DHARA मातीचे पोषक घटक आणि हवामान विश्लेषण करून योग्य पीक शिफारस देते.",
        waitingForPrediction: "अंदाजाची प्रतिक्षा",
        enterValuesAndClick: "सर्व मूल्ये भरा आणि क्लिक करा",
        askDharaAi: "DHARA AI विचारा",
        askAi: "AI विचारा",
        waitingAnswer: "प्रतीक्षा...",
        chatPlaceholder: "शेतीबद्दल काहीही विचारा...",
        community: "सामुदायिक",
        communityIntro: "प्रश्न विचारा, शेताचा अनुभव सामायिक करा आणि तुमच्या नेटवर्कमधील शेतकऱ्यांकडून व्यावहारिक सल्ले मिळवा.",
        sharePost: "पोस्ट शेअर करा",
        communityAll: "सर्व",
        communityCrops: "पीके",
        communityPest: "कीटक नियंत्रण",
        communityEquipment: "उपकरण आणि साधने",
        communityGeneral: "सामान्य चर्चा",
        communityPostTitle: "पोस्ट शीर्षक",
        communityPostMessage: "तुमचा कृषी अनुभव शेअर करा किंवा प्रश्न विचारा...",
    },
    bn: {
        welcomeBack: "ফিরে স্বাগতম 👋",
        dashboard: "ড্যাশবোর্ড",
        weather: "আবহাওয়া",
        cropRecommendation: "ফসল সুপারিশ",
        soilHealth: "মাটির স্বাস্থ্য",
        fertilizerCalculator: "সার ক্যালকুলেটর",
        govtSchemes: "সরকারি স্কিম",
        diseaseDetection: "রোগ শনাক্তকরণ",
        marketPrices: "বাজার দর",
        aiAssistant: "AI সহকারী",
        logout: "লগআউট",
        rainProbability: "বৃষ্টিপাতের সম্ভাবনা:",
        moisture: "আর্দ্রতা:",
        aiAdvice: "AI পরামর্শ",
        confidence: "বিশ্বাস",
        alternative: "বিকল্প",
        farmAlerts: "ফার্ম অ্যালার্ট",
        liveWeather: "লাইভ আবহাওয়া",
        detectingLocation: "অবস্থান শনাক্ত করা হচ্ছে...",
        humidity: "আর্দ্রতা",
        wind: "বাতাস",
        soilSensor: "মাটি সেন্সর",
        connectSensor: "সেন্সর কানেক্ট করুন",
        fertilizerText: "মাটির NPK মান লিখুন অথবা সেন্সর কানেক্ট করুন।",
        nitrogenLabel: "নাইট্রোজেন (N)",
        phosphorusLabel: "ফসফরাস (P)",
        potassiumLabel: "পটাশিয়াম (K)",
        areaLabel: "এলাকা (একর)",
        calculateRecommendation: "সুপারিশ গণনা করুন",
        waitingForCalculation: "গণনার জন্য অপেক্ষা...",
        soilHealthAnalysis: "মাটি স্বাস্থ্য বিশ্লেষণ",
        uploadCropImage: "ফসলের ছবি আপলোড করুন",
        detectDisease: "রোগ শনাক্ত করুন",
        todayMarketPrices: "আজকের বাজার দর",
        loadingPrices: "দর লোড হচ্ছে...",
        cropRecommendationText: "মাটির পুষ্টি ও আবহাওয়ার ভিত্তিতে শীর্ষ ফসল সুপারিশ পান।",
        temperatureLabel: "তাপমাত্রা (°C)",
        humidityLabel: "আর্দ্রতা (%)",
        rainfallLabel: "বৃষ্টি (mm)",
        soilPHLabel: "মাটি pH",
        predictCrops: "ফসল ভবিষ্যদ্বাণী",
        topCropRecommendations: "শীর্ষ ফসল সুপারিশ",
        topCropDescription: "DHARA মাটির পুষ্টি ও আবহাওয়া বিশ্লেষণ করে সেরা ফসল সুপারিশ দেয়।",
        waitingForPrediction: "ভবিষ্যদ্বাণীর জন্য অপেক্ষা",
        enterValuesAndClick: "সব মান লিখে ক্লিক করুন",
        askDharaAi: "DHARA AI জিজ্ঞেস করুন",
        askAi: "AI জিজ্ঞেস করুন",
        waitingAnswer: "অপেক্ষা...",
        chatPlaceholder: "কৃষি নিয়ে কিছু জিজ্ঞেস করুন...",
        community: "কমিউনিটি",
        communityIntro: "প্রশ্ন করুন, কৃষি অভিজ্ঞতা শেয়ার করুন এবং আপনার নেটওয়ার্কের চাষীদের কাছ থেকে ব্যবহারিক পরামর্শ পান।",
        sharePost: "পোস্ট শেয়ার করুন",
        communityAll: "সব",
        communityCrops: "ফসল",
        communityPest: "কীট নিয়ন্ত্রণ",
        communityEquipment: "উপকরণ ও টুলস",
        communityGeneral: "সাধারণ চ্যাট",
        communityPostTitle: "পোস্টের শিরোনাম",
        communityPostMessage: "আপনার কৃষি অভিজ্ঞতা শেয়ার করুন বা প্রশ্ন করুন...",
    },
};

let latitude = null;
let longitude = null;
let weatherRefreshTimer = null;
let sensorRefreshTimer = null;
let sensorConnected = false;
let webSerialActive = false;
let webSerialReader = null;
let webSerialPort = null;
let webSerialPipePromise = null;
let sensorPH = null;
let currentLanguage = localStorage.getItem("dharaLang") || "en";
let activeCommunityFilter = "All";
let currentDiseasePreviewUrl = null;
const connectButton = document.getElementById("connectSensorBtn");
const disconnectButton = document.getElementById("disconnectSensorBtn");
const sensorBaudSelect = document.getElementById("sensorBaudRate");
const sensorApiUrl = `${API_BASE_URL}/sensor/latest`;
const locationCache = new Map();
const indianStates = [
    "Andaman and Nicobar Islands", "Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar",
    "Chandigarh", "Chhattisgarh", "Dadra and Nagar Haveli and Daman and Diu", "Delhi", "Goa",
    "Gujarat", "Haryana", "Himachal Pradesh", "Jammu and Kashmir", "Jharkhand", "Karnataka",
    "Kerala", "Ladakh", "Lakshadweep", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya",
    "Mizoram", "Nagaland", "Odisha", "Puducherry", "Punjab", "Rajasthan", "Sikkim",
    "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal"
];

let communityPosts = [];


// =============================
// GET LOCATION
// =============================

function getLocation() {

    if (!navigator.geolocation) {

        loadIpFallback().catch((error) => console.error("IP fallback error:", error));
        return;

    }

    navigator.geolocation.getCurrentPosition(

        success,
        async () => {
            await loadIpFallback();
        },

        {
            enableHighAccuracy: true,
            maximumAge: 60000,
            timeout: 10000
        }

    );

}

async function loadIpFallback() {
    try {
        const response = await fetch("https://ipapi.co/json/");
        const data = await response.json();

        if (!data.latitude || !data.longitude) {
            throw new Error("Location fallback unavailable");
        }

        latitude = Number(data.latitude);
        longitude = Number(data.longitude);

        await reverseGeocode();
        await loadWeather();
        await loadForecast();
        startWeatherRefresh();
    } catch (err) {
        console.error("IP fallback error:", err);
        setText("city", "Location unavailable");
        setText("condition", "Enable location to load weather");
    }
}

function startWeatherRefresh() {
    if (!weatherRefreshTimer) {
        weatherRefreshTimer = setInterval(async () => {
            if (latitude !== null && longitude !== null) {
                await loadWeather();
                await loadForecast();
            }
        }, 5 * 60 * 1000);
    }
}

async function success(position) {
    latitude = position.coords.latitude;
    longitude = position.coords.longitude;

    await reverseGeocode();
    await loadWeather();
    await loadForecast();
    startWeatherRefresh();
}

function error(err) {

    console.log(err);
    setText("city", "Location unavailable");
    setText("condition", "Enable location to load weather");

}


// =============================
// REVERSE GEOCODING
// =============================

async function reverseGeocode() {

    try {

        const response = await fetch(

            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`

        );

        const data = await response.json();

        const address = data.address || {};
        setText("city",
            address.city ||
            address.town ||
            address.village ||
            "Unknown");

        setText("district",
            address.county ||
            address.state_district ||
            address.suburb ||
            address.city_district ||
            "");

        setText("state", address.state || "N/A");

    }

    catch(err){

        console.log(err);

    }

}


// =============================
// WEATHER (current)
// =============================

async function loadWeather() {
    if (latitude === null || longitude === null) return;

    try {
        const response = await fetch(
            `${API_BASE_URL}/weather/current?lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`
        );
        const payload = await response.json();
        const weather = payload.data;

        if (!response.ok || !payload.success || !weather?.main || !weather.weather?.length) {
            throw new Error(payload.message || "Weather unavailable");
        }

        const temp = Math.round(weather.main.temp);
        const condition = weather.weather[0].main;
        const windKmh = Math.round(Number(weather.wind?.speed || 0) * 3.6);

        setText("temperature", `${temp}°C`);
        setText("temp", `${temp}°C`);
        setText("humidity", `${weather.main.humidity}%`);
        setText("wind", `${windKmh} km/h`);
        setText("condition", condition);
        setText("weatherStatus", `${condition} • ${temp}°C`);

        setWeatherIcon(condition);
        updateFarmAlerts(condition, temp);

        // Gently pre-fill crop recommendation temperature & humidity if blank
        const cropTemp = document.getElementById("cropTemp");
        const cropHumidity = document.getElementById("cropHumidity");
        if (cropTemp && !cropTemp.value) cropTemp.value = temp;
        if (cropHumidity && !cropHumidity.value) cropHumidity.value = weather.main.humidity;
    } catch (err) {
        console.error("Weather error:", err);
        setText("condition", "Weather unavailable");
    }
}

// =============================
// FORECAST (real rain probability)
// =============================

async function loadForecast() {
    if (latitude === null || longitude === null) return;

    try {
        const response = await fetch(
            `${API_BASE_URL}/weather/forecast?lat=${encodeURIComponent(latitude)}&lon=${encodeURIComponent(longitude)}`
        );
        const payload = await response.json();
        const data = payload.data;

        if (!response.ok || !payload.success || !Array.isArray(data?.list) || !data.list.length) {
            throw new Error(payload.message || "Forecast unavailable");
        }

        const next24 = data.list.slice(0, 8);
        const maxPop = Math.max(...next24.map((item) => Number(item.pop || 0)));
        const rainChance = Math.round(maxPop * 100);

        setText("rainChance", `${rainChance}%`);
    } catch (err) {
        console.error("Forecast error:", err);
    }
}


// =============================
// WEATHER ICON (animated Meteocons, matches condition)
// =============================

function setWeatherIcon(condition) {

    const box = document.querySelector(".weather-icon");
    if (!box) return;

    const c = (condition || "").toLowerCase();
    let icon = "partly-cloudy-day";   // default

    if (c.includes("thunder") || c.includes("storm")) {
        icon = "thunderstorms";
    } else if (c.includes("drizzle")) {
        icon = "drizzle";
    } else if (c.includes("rain")) {
        icon = "rain";
    } else if (c.includes("snow")) {
        icon = "snow";
    } else if (c.includes("clear")) {
        icon = "clear-day";
    } else if (c.includes("cloud")) {
        icon = "cloudy";
    } else if (c.includes("mist") || c.includes("fog") || c.includes("haze")) {
        icon = "fog";
    }

    box.innerHTML =
        `<img src="https://cdn.jsdelivr.net/npm/@meteocons/svg/fill/${icon}.svg" alt="${condition}" width="110" height="110">`;
}


// =============================
// FARM ALERTS (weather-based)
// =============================

function updateFarmAlerts(condition, temp) {

    let title = "✅ No Alerts";
    let message = "Farm conditions look good.";

    const c = (condition || "").toLowerCase();

    if (c.includes("thunder") || c.includes("storm")) {
        title = "⛈ Storm Warning";
        message = "Secure young plants and drain excess water from fields.";
    } else if (c.includes("rain") || c.includes("drizzle")) {
        title = "🌧 Rain Expected";
        message = "Delay irrigation and avoid spraying pesticides today.";
    } else if (temp >= 35) {
        title = "🌡 High Heat";
        message = "Water crops early morning or evening to reduce heat stress.";
    } else if (temp <= 10) {
        title = "❄ Cold Alert";
        message = "Protect crops from frost, especially during the night.";
    }

    setText("alertTitle", title);
    setText("alertMessage", message);
    setText("alertTime", "Updated just now");
}


// =============================
// CONNECT SENSOR (Web Serial + Backend Arduino + IoT HTTP)
// =============================

const webSerialBuffer = { n: null, p: null, k: null, ph: null, moisture: null };

function applyLiveSensorReading(reading, sourceLabel = "Live Arduino Reading") {
    const n = Number(reading.n);
    const p = Number(reading.p);
    const k = Number(reading.k);
    if (![n, p, k].every(Number.isFinite)) return;

    setText("nitrogen", n);
    setText("phosphorus", p);
    setText("potassium", k);
    setText("soilCardNitrogen", n);
    setText("soilCardPhosphorus", p);
    setText("soilCardPotassium", k);
    setText("soilScore", getSoilScore({ n, p, k }));
    setText("soilMoisture", Number.isFinite(Number(reading.moisture)) && reading.moisture !== null ? `${reading.moisture}%` : "N/A");
    setText("sensorStatus", `🟢 ${sourceLabel}`);
    setText("soilHealthStatus", `NPK readings received at ${formatReadingTime(reading.updatedAt)}`);
    setText("soilSuggestion", getSoilSuggestion({ n, p, k }));
    sensorPH = Number.isFinite(Number(reading.ph)) && reading.ph !== null ? Number(reading.ph) : null;

    const pairs = [
        ["nValue", n],
        ["pValue", p],
        ["kValue", k],
        ["cropN", n],
        ["cropP", p],
        ["cropK", k]
    ];
    pairs.forEach(([id, val]) => {
        const input = document.getElementById(id);
        if (input) input.value = val;
    });
    if (sensorPH !== null) {
        const phInput = document.getElementById("cropPH");
        if (phInput) phInput.value = sensorPH;
    }

    setText("fertilizerSensorStatus", `${sourceLabel} updated at ${formatReadingTime(reading.updatedAt)}.`);
    sensorConnected = true;
}

function handleWebSerialLine(line) {
    const trimmed = line.trim();
    if (!trimmed) return;

    setText("sensorDebugText", `Last reading line: ${trimmed.slice(0, 120)}`);

    // 1. JSON: {"n":45,"p":22,"k":38,"ph":6.5,"moisture":55}
    if (trimmed.startsWith("{") && trimmed.endsWith("}")) {
        try {
            const obj = JSON.parse(trimmed);
            const n = obj.n ?? obj.N ?? obj.nitrogen ?? obj.Nitrogen;
            const p = obj.p ?? obj.P ?? obj.phosphorus ?? obj.Phosphorus;
            const k = obj.k ?? obj.K ?? obj.potassium ?? obj.Potassium;
            const ph = obj.ph ?? obj.pH ?? obj.PH ?? null;
            const moisture = obj.moisture ?? obj.Moisture ?? obj.humidity ?? null;
            if ([n, p, k].every((v) => v !== undefined && Number.isFinite(Number(v)))) {
                applyLiveSensorReading({ n, p, k, ph, moisture, updatedAt: new Date().toISOString() }, "USB Sensor Connected");
            }
        } catch {
            // Ignore partial JSON line
        }
        return;
    }

    // 2. CSV: DATA,n,p,k[,ph[,moisture]]
    if (trimmed.toUpperCase().startsWith("DATA,")) {
        const parts = trimmed.split(",").map((part) => part.trim());
        if (parts.length >= 4 && parts.length <= 6) {
            const n = Number(parts[1]);
            const p = Number(parts[2]);
            const k = Number(parts[3]);
            const ph = parts[4] !== undefined && parts[4] !== "" ? Number(parts[4]) : null;
            const moisture = parts[5] !== undefined && parts[5] !== "" ? Number(parts[5]) : null;
            if ([n, p, k].every(Number.isFinite)) {
                applyLiveSensorReading({
                    n, p, k,
                    ph: Number.isFinite(ph) ? ph : null,
                    moisture: Number.isFinite(moisture) ? moisture : null,
                    updatedAt: new Date().toISOString()
                }, "USB Sensor Connected");
            }
        }
        return;
    }

    // 3. Inline shorthand: N:45 P:22 K:38 (or N=45,P=22,K=38)
    const inlineN = trimmed.match(/\bN\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    const inlineP = trimmed.match(/\bP\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    const inlineK = trimmed.match(/\bK\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    if (inlineN && inlineP && inlineK) {
        const inlinePh = trimmed.match(/\bpH\s*[:=]\s*(\d+(?:\.\d+)?)/i);
        const inlineMoist = trimmed.match(/\b(?:moisture|moist|m)\s*[:=]\s*(\d+(?:\.\d+)?)/i);
        applyLiveSensorReading({
            n: Number(inlineN[1]),
            p: Number(inlineP[1]),
            k: Number(inlineK[1]),
            ph: inlinePh ? Number(inlinePh[1]) : null,
            moisture: inlineMoist ? Number(inlineMoist[1]) : null,
            updatedAt: new Date().toISOString()
        }, "USB Sensor Connected");
        return;
    }

    // 4. Labeled multi-line: Nitrogen: 45 / Phosphorus: 22 / Potassium: 38 / pH: 6.5 / Moisture: 55
    const match = trimmed.match(/^(Nitrogen|Phosphorus|Potassium|pH|Soil\s*Moisture|Moisture)\s*[:=]\s*(\d+(?:\.\d+)?)/i);
    if (!match) return;

    const rawKey = match[1].toLowerCase().replace(/\s+/g, "");
    const key = {
        nitrogen: "n",
        phosphorus: "p",
        potassium: "k",
        ph: "ph",
        moisture: "moisture",
        soilmoisture: "moisture"
    }[rawKey];
    if (!key) return;

    webSerialBuffer[key] = Number(match[2]);
    if ([webSerialBuffer.n, webSerialBuffer.p, webSerialBuffer.k].every((v) => v !== null)) {
        applyLiveSensorReading({
            ...webSerialBuffer,
            updatedAt: new Date().toISOString()
        }, "USB Sensor Connected");
        webSerialBuffer.n = null;
        webSerialBuffer.p = null;
        webSerialBuffer.k = null;
        webSerialBuffer.ph = null;
        webSerialBuffer.moisture = null;
    }
}

async function disconnectWebSerial() {
    webSerialActive = false;
    try {
        if (webSerialReader) {
            await webSerialReader.cancel().catch(() => {});
            webSerialReader = null;
        }
        if (webSerialPipePromise) {
            await webSerialPipePromise.catch(() => {});
            webSerialPipePromise = null;
        }
        if (webSerialPort) {
            await webSerialPort.close().catch(() => {});
            webSerialPort = null;
        }
    } catch (err) {
        console.warn("Serial disconnect warning:", err);
    }

    if (connectButton) connectButton.hidden = false;
    if (disconnectButton) disconnectButton.hidden = true;
    if (sensorBaudSelect) sensorBaudSelect.disabled = false;
    sensorConnected = false;
    sensorPH = null;
    setText("sensorStatus", "⚪ No Sensor Connected");
    setText("soilHealthStatus", "Waiting for sensor...");
    setText("soilSuggestion", "Connect an Arduino sensor or enter NPK values manually in the Fertilizer Calculator.");
    setText("fertilizerSensorStatus", "Sensor disconnected — manual NPK input mode is active.");
    setText("sensorDebugText", "Disconnected. Ready to reconnect anytime.");
}

disconnectButton?.addEventListener("click", () => {
    disconnectWebSerial().catch((err) => console.error("Disconnect error:", err));
});

connectButton?.addEventListener("click", async () => {
    if (!("serial" in navigator)) {
        setText("sensorStatus", "⚪ Web Serial not supported (use Chrome/Edge)");
        setText("soilHealthStatus", "Sensor hardware unavailable in this browser");
        setText("soilSuggestion", "Open DHARA in Chrome or Edge on desktop to connect USB hardware, or enter NPK values manually.");
        setText("sensorDebugText", "Web Serial requires desktop Chrome or Edge on localhost or HTTPS.");
        return;
    }

    const baudRate = Number(sensorBaudSelect?.value) || 9600;

    try {
        webSerialPort = await navigator.serial.requestPort();
        await webSerialPort.open({ baudRate });

        webSerialActive = true;
        sensorConnected = true;
        connectButton.hidden = true;
        if (disconnectButton) disconnectButton.hidden = false;
        if (sensorBaudSelect) sensorBaudSelect.disabled = true;

        setText("sensorStatus", `🟢 USB Connected (${baudRate} baud)`);
        setText("soilHealthStatus", "Waiting for live sensor readings...");
        setText("soilSuggestion", "Sensor hardware is connected. Streaming NPK data...");
        setText("fertilizerSensorStatus", "USB sensor connected. Waiting for reading...");
        setText("sensorDebugText", `Listening at ${baudRate} baud... waiting for first line from hardware.`);

        const decoder = new TextDecoderStream();
        webSerialPipePromise = webSerialPort.readable.pipeTo(decoder.writable).catch(() => {});
        webSerialReader = decoder.readable.getReader();

        let buffer = "";
        while (webSerialActive) {
            const { value, done } = await webSerialReader.read();
            if (done) break;
            buffer += value;
            const lines = buffer.split(/\r?\n/);
            buffer = lines.pop() || "";
            lines.forEach(handleWebSerialLine);
        }
    } catch (err) {
        console.log("Hardware connection cancelled or unavailable:", err);
        if (webSerialActive || webSerialPort) {
            await disconnectWebSerial();
        } else {
            setText("sensorDebugText", "Connection cancelled or port is busy (close Arduino Serial Monitor first).");
        }
    }
});

async function loadSensorReading() {
    if (webSerialActive) return;

    try {
        const response = await fetch(sensorApiUrl);
        const data = await response.json();
        const reading = data.reading || {};
        const hardwareConnected = reading.connected === true;
        const hasReading = [reading.n, reading.p, reading.k]
            .every((value) => Number.isFinite(Number(value)));

        if (!hardwareConnected || !hasReading) {
            clearSensorDisplay();
            return;
        }

        applyLiveSensorReading(reading, "Live Arduino Reading");
    } catch (error) {
        console.error("Sensor reading error:", error);
        clearSensorDisplay();
    }
}

function clearSensorDisplay() {
    if (sensorConnected) {
        ["nitrogen", "phosphorus", "potassium", "soilCardNitrogen", "soilCardPhosphorus", "soilCardPotassium"]
            .forEach((id) => setText(id, "--"));
        setText("soilScore", "--");
        setText("soilMoisture", "--%");
        setText("sensorStatus", "⚪ No Sensor Connected");
        setText("soilHealthStatus", "Waiting for sensor...");
        setText("soilSuggestion", "Connect an Arduino sensor or enter NPK values manually in the Fertilizer Calculator.");
    }
    sensorConnected = false;
    sensorPH = null;
    // IMPORTANT: never wipe manual values typed by the user in #nValue / #pValue / #kValue!
    setText("fertilizerSensorStatus", "No Arduino connected — manual NPK input mode is active.");
}

function formatReadingTime(updatedAt) {
    if (!updatedAt) return "just now";
    return new Date(updatedAt).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function getSoilScore(reading) {
    const values = [Number(reading.n), Number(reading.p), Number(reading.k)];
    const balanced = values.filter((value) => value >= 30 && value <= 120).length;
    
    if (balanced === 3) {
        return "Good";
    }
    if (balanced === 2) {
        return "Fair";
    }
    return "Needs attention";
}

function getSoilSuggestion(reading) {
    const low = [];
    if (Number(reading.n) < 30) low.push("nitrogen");
    if (Number(reading.p) < 20) low.push("phosphorus");
    if (Number(reading.k) < 20) low.push("potassium");
    return low.length
        ? `Consider a soil test and improve ${low.join(", ")}.`
        : "NPK levels are in a healthy range. Maintain balanced fertilization.";
}

function buildSoilHealthCard() {
    const name = document.getElementById("farmerName").value.trim();
    const area = document.getElementById("farmerArea").value.trim();
    const card = document.getElementById("soilHealthCard");

    const sensorN = document.getElementById("soilCardNitrogen").textContent;
    const sensorP = document.getElementById("soilCardPhosphorus").textContent;
    const sensorK = document.getElementById("soilCardPotassium").textContent;

    const manualN = document.getElementById("nValue")?.value.trim();
    const manualP = document.getElementById("pValue")?.value.trim();
    const manualK = document.getElementById("kValue")?.value.trim();

    const usingSensor = ![sensorN, sensorP, sensorK].includes("--");
    const nitrogen = usingSensor ? sensorN : manualN;
    const phosphorus = usingSensor ? sensorP : manualP;
    const potassium = usingSensor ? sensorK : manualK;

    if (!name || !area || !nitrogen || !phosphorus || !potassium) {
        card.hidden = false;
        card.innerHTML = "<strong>Please enter your farmer name, farm area, and connect an Arduino sensor (or enter NPK values in the Fertilizer Calculator above).</strong>";
        return;
    }

    const readingObj = { n: Number(nitrogen), p: Number(phosphorus), k: Number(potassium) };
    const assessmentScore = usingSensor ? document.getElementById("soilScore").textContent : getSoilScore(readingObj);
    const assessmentSuggestion = usingSensor ? document.getElementById("soilSuggestion").textContent : getSoilSuggestion(readingObj);
    const dataSource = usingSensor ? "Live Arduino sensor" : "Manual NPK entry";

    const details = [
        ["Phone", document.getElementById("farmerPhone").value.trim()],
        ["Village", document.getElementById("farmerVillage").value.trim()],
        ["District", document.getElementById("farmerDistrict").value.trim()],
        ["State", document.getElementById("farmerState").value.trim()],
        ["Farm area", `${area} acres`],
        ["Current crop", document.getElementById("farmerCrop").value.trim()],
        ["Data source", dataSource]
    ].filter(([, value]) => value);

    card.hidden = false;
    card.innerHTML = `
        <div class="soil-health-card-header">
            <div><span>DHARA</span><h3>Soil Health Card</h3></div>
            <strong>${escapeHtml(new Date().toLocaleDateString())}</strong>
        </div>
        <p><strong>Farmer:</strong> ${escapeHtml(name)}</p>
        <div class="soil-health-details">${details.map(([label, value]) => `<span><b>${escapeHtml(label)}</b>${escapeHtml(value)}</span>`).join("")}</div>
        <div class="soil-health-npk"><span>N <b>${escapeHtml(String(nitrogen))}</b></span><span>P <b>${escapeHtml(String(phosphorus))}</b></span><span>K <b>${escapeHtml(String(potassium))}</b></span></div>
        <p><strong>Assessment:</strong> ${escapeHtml(assessmentScore)}. ${escapeHtml(assessmentSuggestion)}</p>
        <button type="button" class="print-card-btn" onclick="downloadSoilCardPdf()">Download / Print PDF</button>
    `;
}

function downloadSoilCardPdf() {
    const card = document.getElementById("soilHealthCard");
    if (!card || card.hidden) return;
    window.print();
}

function escapeHtml(value) {
    return String(value ?? "").replace(/[&<>'"]/g, (character) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        "'": "&#39;",
        '"': "&quot;"
    }[character]));
}


// =============================
// FERTILIZER
// =============================

function calculateFertilizer() {
    const nRaw = document.getElementById("nValue").value.trim();
    const pRaw = document.getElementById("pValue").value.trim();
    const kRaw = document.getElementById("kValue").value.trim();
    const area = Number(document.getElementById("area").value) || 0;
    const resultBox = document.getElementById("fertilizerResult");

    if (nRaw === "" || pRaw === "" || kRaw === "") {
        resultBox.textContent = "Enter Nitrogen, Phosphorus, and Potassium values (or connect your Arduino sensor).";
        return;
    }

    const n = Number(nRaw);
    const p = Number(pRaw);
    const k = Number(kRaw);
    const soilPH = sensorPH ?? 6.5;
    const pHSource = sensorPH === null ? "estimated neutral pH" : "live sensor";
    const npkSource = sensorConnected ? "Live Arduino sensor" : "Manual input";

    if (![n, p, k].every((value) => Number.isFinite(value) && value >= 0)) {
        resultBox.textContent = "Enter valid non-negative NPK values.";
        return;
    }

    if (area <= 0) {
        resultBox.textContent = "Enter a farm area greater than zero.";
        return;
    }

    // Recommended plant nutrient demand in kg per acre (N, P2O5, K2O).
    // Soil sensor values are mg/kg, so they are used as sufficiency bands,
    // not directly converted to kilograms of fertilizer.
    const cropDemand = {
        general: [40, 20, 20], rice: [50, 25, 25], wheat: [45, 20, 20],
        maize: [55, 25, 25], cotton: [45, 20, 20], soybean: [20, 30, 20],
        sugarcane: [80, 35, 35], tomato: [60, 30, 40], potato: [60, 30, 40]
    };
    const crop = document.getElementById("fertilizerCrop").value;
    const [demandN, demandP, demandK] = cropDemand[crop] || cropDemand.general;
    const soilFactor = (value, sufficient, medium) => {
        if (value >= sufficient) {
            return 0.25;
        }
        if (value >= medium) {
            return 0.60;
        }
        return 1;
    };
    let phFactor = 1;
    if (soilPH !== null && !(soilPH >= 6 && soilPH <= 7.5)) {
        if (soilPH >= 5.5 && soilPH <= 8) {
            phFactor = 1.1;
        } else {
            phFactor = 1.25;
        }
    }
    const nitrogenNeed = demandN * soilFactor(n, 120, 60) * area * phFactor;
    const phosphorusNeed = demandP * soilFactor(p, 60, 30) * area * phFactor;
    const potassiumNeed = demandK * soilFactor(k, 80, 40) * area * phFactor;
    const dap = phosphorusNeed / 0.46;
    const dapNitrogen = dap * 0.18;
    const urea = Math.max(0, nitrogenNeed - dapNitrogen) / 0.46;
    const mop = potassiumNeed / 0.60;
    const compost=1000*area;

    const amountLabel = (amount) => amount < 0.1 ? "Not required" : `${amount.toFixed(1)} kg`;
    const phAdjustmentText = phFactor === 1 ? "normal" : `${Math.round((phFactor - 1) * 100)}%`;
    const phMessage = sensorPH === null
        ? "This neutral value is used because the connected Arduino sketch measures NPK only; it is not a measured soil pH."
        : `A ${phAdjustmentText} pH efficiency adjustment was applied.`;

    document.getElementById("fertilizerResult").innerHTML=`

        <h3>🌱 Recommendation</h3>

        <hr><br>

        Urea : <b>${amountLabel(urea)}</b><br><br>

        DAP : <b>${amountLabel(dap)}</b><br><br>

        MOP : <b>${amountLabel(mop)}</b><br><br>

        Organic Compost : <b>${compost.toFixed(1)} kg</b><br><br>

        <small>Source: <b>${escapeHtml(npkSource)}</b> • Soil pH: <b>${soilPH.toFixed(1)} (${pHSource})</b>. ${phMessage} Urea supplies 46% N, DAP supplies 46% P₂O₅ and MOP supplies 60% K₂O. Confirm with a local soil laboratory.</small>

    `;

}


// =============================
// CROP PREDICTION
// =============================

function predictCrop() {
    const nRaw = document.getElementById("cropN").value.trim();
    const pRaw = document.getElementById("cropP").value.trim();
    const kRaw = document.getElementById("cropK").value.trim();
    const tempRaw = document.getElementById("cropTemp").value.trim();
    const humidityRaw = document.getElementById("cropHumidity").value.trim();
    const rainfallRaw = document.getElementById("cropRainfall").value.trim();
    const phRaw = document.getElementById("cropPH").value.trim();

    if (![nRaw, pRaw, kRaw, tempRaw, humidityRaw, rainfallRaw, phRaw].some(Boolean)) {
        document.getElementById("cropResult").innerHTML =
            '<div class="crop-item"><h3>Enter soil & weather values</h3><p>Fill in at least soil NPK or weather details and click Predict Crops.</p></div>';
        return;
    }

    const n = Number(nRaw) || 0;
    const p = Number(pRaw) || 0;
    const k = Number(kRaw) || 0;
    const temp = tempRaw === "" ? 25 : Number(tempRaw);
    const humidity = Number(humidityRaw) || 0;
    const rainfall = Number(rainfallRaw) || 0;
    const ph = phRaw === "" ? 6.5 : Number(phRaw);

    const crops = [];

    // Rice
    if (rainfall >= 150 && humidity >= 65 && temp >= 20 && temp <= 36) {
        const bonus = (n >= 40 ? 4 : 0) + (p >= 25 ? 3 : 0);
        crops.push({
            name: "🌾 Rice",
            score: Math.min(98, 88 + bonus),
            profit: "₹60,000 / acre",
            water: "High",
            reason: "Strong rainfall, warm temperature, and humidity suit paddy cultivation."
        });
    }

    // Cotton
    if (ph >= 5.8 && ph <= 8.0 && temp >= 21 && temp <= 38 && k >= 30) {
        const bonus = (p >= 20 ? 3 : 0) + (n >= 40 ? 3 : 0);
        crops.push({
            name: "🧵 Cotton",
            score: Math.min(95, 84 + bonus),
            profit: "₹1,00,000 / acre",
            water: "Medium",
            reason: "Balanced pH, warm climate, and potassium support healthy cotton bolls."
        });
    }

    // Soybean
    if (n >= 25 && p >= 25 && ph >= 5.8 && ph <= 7.5 && temp >= 18 && temp <= 33) {
        crops.push({
            name: "🌱 Soybean",
            score: n >= 40 ? 90 : 84,
            profit: "₹55,000 / acre",
            water: "Medium",
            reason: "Good nitrogen, phosphorus, and moderate pH suit soybean."
        });
    }

    // Maize
    if (temp >= 18 && temp <= 35 && rainfall >= 40 && rainfall <= 180) {
        const bonus = (n >= 40 ? 4 : 0) + (p >= 20 ? 2 : 0);
        crops.push({
            name: "🌽 Maize",
            score: Math.min(92, 80 + bonus),
            profit: "₹45,000 / acre",
            water: "Low–Medium",
            reason: "Warm weather and balanced nutrients make maize a reliable choice."
        });
    }

    // Wheat
    if (temp >= 10 && temp <= 26 && ph >= 6.0 && ph <= 7.8) {
        const bonus = (n >= 40 ? 4 : 0) + (p >= 25 ? 3 : 0) + (k >= 25 ? 2 : 0);
        crops.push({
            name: "🌾 Wheat",
            score: Math.min(94, 82 + bonus),
            profit: "₹50,000 / acre",
            water: "Medium",
            reason: "Cool-to-mild temperature and suitable soil pH favor wheat."
        });
    }

    // Sugarcane
    if (rainfall >= 100 && temp >= 20 && temp <= 38) {
        const bonus = (n >= 60 ? 4 : 0) + (k >= 40 ? 3 : 0);
        crops.push({
            name: "🍃 Sugarcane",
            score: Math.min(93, 79 + bonus),
            profit: "₹1,20,000 / acre",
            water: "High",
            reason: "High moisture availability and warm temperatures suit sugarcane."
        });
    }

    // Groundnut fallback for moderate/dry sandy-like inputs
    if (crops.length === 0 && temp >= 18 && temp <= 36 && ph >= 5.5 && ph <= 7.5) {
        crops.push({
            name: "🥜 Groundnut",
            score: 76,
            profit: "₹52,000 / acre",
            water: "Low",
            reason: "Hardier oilseed option for moderate temperature and soil pH."
        });
    }

    crops.sort((a, b) => b.score - a.score);

    // Update the "AI Advice" card on the dashboard
    if (crops.length > 0) {
        setText("topCrop", crops[0].name);
        setText("confidence", "Confidence : " + crops[0].score + "%");
        setText("altCrop", "Alternative : " + (crops[1] ? crops[1].name : "None"));
    } else {
        setText("topCrop", "No match");
        setText("confidence", "Confidence : --");
        setText("altCrop", "Alternative : --");
    }

    let html = "";

    crops.slice(0,3).forEach((crop,index)=>{

        let medal;
        if (index == 0) {
            medal = "🥇";
        } else if (index == 1) {
            medal = "🥈";
        } else {
            medal = "🥉";
        }

        html += `

        <div class="crop-result-card">

            <h3>

            ${medal}

            ${crop.name}

            </h3>

            <p><strong>Suitability:</strong> ${crop.score}%</p>

            <p><strong>Profit:</strong> ${crop.profit}</p>

            <p><strong>Water:</strong> ${crop.water}</p>

            <p>${crop.reason}</p>

        </div>

        `;

    });

    document.getElementById("cropResult").innerHTML = html ||
        "<div class=\"crop-item\"><h3>No suitable crop found</h3><p>Try entering complete soil and weather values.</p></div>";

}

// =============================

window.addEventListener("DOMContentLoaded", () => {
    initUserGreeting();
    initLanguageSwitcher();
    attachMarketSearch();
    attachCommunityEvents();
    attachBellButton();
    attachChatShortcut();
    loadCommunityPosts().catch((error) => console.error("Community load error:", error));
    getLocation();
    loadMarketPrices("").catch((error) => console.error("Market prices error:", error));
});

function initUserGreeting() {
    const user = getStoredUser();
    const greeting = document.getElementById("welcomeUser");
    if (user?.fullName && greeting) {
        greeting.textContent = `Logged in as ${user.fullName}${user.district ? ` • ${user.district}` : ""}`;
    }

    // Pre-fill Soil Health Card fields if empty
    const nameInput = document.getElementById("farmerName");
    const phoneInput = document.getElementById("farmerPhone");
    if (user?.fullName && nameInput && !nameInput.value) nameInput.value = user.fullName;
    if (user?.phone && phoneInput && !phoneInput.value) phoneInput.value = user.phone;

    // Verify token quietly if present
    const token = getStoredToken();
    if (token) {
        fetch(`${API_BASE_URL}/auth/me`, { headers: authHeaders() })
            .then((res) => res.ok ? res.json() : null)
            .then((data) => {
                if (data?.user && greeting) {
                    greeting.textContent = `Logged in as ${data.user.fullName}${data.user.district ? ` • ${data.user.district}` : ""}`;
                }
            })
            .catch(() => {});
    }
}

function attachBellButton() {
    const bell = document.getElementById("alertBellBtn");
    bell?.addEventListener("click", () => {
        const title = document.getElementById("alertTitle")?.textContent || "No Alerts";
        const msg = document.getElementById("alertMessage")?.textContent || "Farm conditions look good.";
        scrollToSection("dashboardTop");
        const alertCard = document.getElementById("alertTitle")?.closest(".card");
        if (alertCard) {
            alertCard.style.borderColor = "#2E7D32";
            setTimeout(() => { alertCard.style.borderColor = ""; }, 1800);
        }
        bell.title = `${title}: ${msg}`;
    });
}

function attachChatShortcut() {
    const chatInput = document.getElementById("chatInput");
    chatInput?.addEventListener("keydown", (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            event.preventDefault();
            askAI();
        }
    });
}

function scrollToSection(id, clickedButton = null) {
    const target = document.getElementById(id);
    if (target) {
        target.scrollIntoView({ behavior: "smooth" });
    }
    if (clickedButton) {
        document.querySelectorAll(".sidebar ul button").forEach((btn) => btn.classList.remove("active"));
        clickedButton.classList.add("active");
    }
}

function logout() {
    localStorage.removeItem("dharaToken");
    localStorage.removeItem("dharaUser");
    sessionStorage.removeItem("dharaToken");
    sessionStorage.removeItem("dharaUser");
    window.location.href = "login.html";
}

function setText(id, value) {
    const element = document.getElementById(id);
    if (element) element.textContent = value;
}

function applyLanguage(language = currentLanguage) {
    currentLanguage = language;
    const dictionary = translations[language] || translations.en;

    document.querySelectorAll("[data-i18n]").forEach((node) => {
        const key = node.dataset.i18n;
        if (dictionary[key]) {
            node.textContent = dictionary[key];
        }
    });

    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
        const key = node.dataset.i18nPlaceholder;
        if (dictionary[key]) {
            node.setAttribute("placeholder", dictionary[key]);
        }
    });
}

function initLanguageSwitcher() {
    const switcher = document.getElementById("languageSwitcher");
    if (!switcher) return;

    switcher.value = currentLanguage;
    switcher.addEventListener("change", (event) => {
        localStorage.setItem("dharaLang", event.target.value);
        applyLanguage(event.target.value);
    });

    applyLanguage(currentLanguage);
}

async function loadCommunityPosts() {
    const feed = document.getElementById("communityFeed");
    if (feed) {
        feed.innerHTML = '<div class="community-empty">Loading community posts...</div>';
    }
    try {
        const response = await fetch(`${API_BASE_URL}/community`);
        const data = await response.json();
        if (response.ok && Array.isArray(data.posts)) {
            communityPosts = data.posts;
        }
    } catch (error) {
        console.error("Community API unavailable:", error);
    }
    renderCommunityFeed(activeCommunityFilter);
}

function renderCommunityFeed(filter = "All") {
    activeCommunityFilter = filter;
    const feed = document.getElementById("communityFeed");
    if (!feed) return;

    const filteredPosts = filter === "All"
        ? communityPosts
        : communityPosts.filter((post) => post.category === filter);

    if (!filteredPosts.length) {
        feed.innerHTML = '<div class="community-empty">No posts in this category yet.</div>';
        return;
    }

    feed.innerHTML = filteredPosts.map((post) => {
        const safeId = escapeHtml(String(post.id));
        const commentsList = Array.isArray(post.comments) ? post.comments : [];
        return `
        <article class="community-post" data-id="${safeId}">
            <div class="community-post-header">
                <span class="badge">${escapeHtml(post.category)}</span>
                <strong>${Number(post.votes) || 0} 👍</strong>
            </div>
            <div class="community-post-meta">Posted by ${escapeHtml(post.authorName || "Farmer")}</div>
            <h3>${escapeHtml(post.title)}</h3>
            <p>${escapeHtml(post.message)}</p>
            <div class="community-actions">
                <button class="vote-btn" type="button" data-vote="${safeId}">Upvote</button>
                <button class="comment-toggle" type="button" data-comments="${safeId}">Comments (${commentsList.length})</button>
            </div>
            <div class="community-comments" id="comments-${safeId}">
                <div class="community-comment-list">
                    ${commentsList.map((comment) => {
                        const text = typeof comment === "string" ? comment : comment.text;
                        const author = typeof comment === "string" ? "Farmer" : (comment.authorName || "Farmer");
                        return `<div class="community-comment-item"><span class="community-comment-author">${escapeHtml(author)}:</span>${escapeHtml(text)}</div>`;
                    }).join("")}
                </div>
                <div class="comment-box">
                    <input type="text" class="comment-input" data-comment-input="${safeId}" placeholder="Add a comment...">
                    <button class="comment-submit" type="button" data-comment-submit="${safeId}">Post</button>
                </div>
            </div>
        </article>
        `;
    }).join("");
}

function attachCommunityEvents() {
    document.querySelectorAll(".filter-chip").forEach((button) => {
        button.addEventListener("click", () => {
            document.querySelectorAll(".filter-chip").forEach((chip) => chip.classList.remove("active"));
            button.classList.add("active");
            renderCommunityFeed(button.dataset.filter);
        });
    });

    const postBtn = document.getElementById("communityPostBtn");
    if (postBtn) {
        postBtn.addEventListener("click", async () => {
            const titleInput = document.getElementById("communityTitle");
            const messageInput = document.getElementById("communityMessage");
            const category = document.getElementById("communityCategory")?.value || "Crops";
            const title = titleInput?.value.trim();
            const message = messageInput?.value.trim();

            if (!title || !message) return;

            postBtn.disabled = true;
            const user = getStoredUser();
            try {
                const response = await fetch(`${API_BASE_URL}/community`, {
                    method: "POST",
                    headers: authHeaders({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ title, message, category, authorName: user?.fullName || "Farmer" })
                });
                const data = await response.json();
                if (!response.ok || !data.success || !data.post) {
                    throw new Error(data.message || "Could not create post.");
                }
                communityPosts.unshift(data.post);
                if (titleInput) titleInput.value = "";
                if (messageInput) messageInput.value = "";
                renderCommunityFeed(activeCommunityFilter);
            } catch (error) {
                console.error("Post error:", error);
            } finally {
                postBtn.disabled = false;
            }
        });
    }

    document.addEventListener("click", async (event) => {
        const voteBtn = event.target.closest("[data-vote]");
        if (voteBtn) {
            const postId = voteBtn.dataset.vote;
            voteBtn.disabled = true;
            try {
                const response = await fetch(`${API_BASE_URL}/community/${encodeURIComponent(postId)}/vote`, {
                    method: "POST"
                });
                const data = await response.json();
                if (response.ok && data.success && data.post) {
                    const idx = communityPosts.findIndex((item) => String(item.id) === String(postId));
                    if (idx !== -1) communityPosts[idx] = data.post;
                }
            } catch (err) {
                console.error("Vote error:", err);
            }
            renderCommunityFeed(activeCommunityFilter);
            return;
        }

        const commentToggle = event.target.closest("[data-comments]");
        if (commentToggle) {
            const postId = commentToggle.dataset.comments;
            const panel = document.getElementById(`comments-${postId}`);
            if (panel) {
                panel.classList.toggle("open");
            }
            return;
        }

        const commentSubmit = event.target.closest("[data-comment-submit]");
        if (commentSubmit) {
            const postId = commentSubmit.dataset.commentSubmit;
            const input = document.querySelector(`[data-comment-input="${CSS.escape(postId)}"]`);
            const text = input?.value.trim();
            if (!text) return;

            commentSubmit.disabled = true;
            const user = getStoredUser();
            try {
                const response = await fetch(`${API_BASE_URL}/community/${encodeURIComponent(postId)}/comments`, {
                    method: "POST",
                    headers: authHeaders({ "Content-Type": "application/json" }),
                    body: JSON.stringify({ text, authorName: user?.fullName || "Farmer" })
                });
                const data = await response.json();
                if (response.ok && data.success && data.post) {
                    const idx = communityPosts.findIndex((item) => String(item.id) === String(postId));
                    if (idx !== -1) communityPosts[idx] = data.post;
                    renderCommunityFeed(activeCommunityFilter);
                    const reopened = document.getElementById(`comments-${postId}`);
                    if (reopened) reopened.classList.add("open");
                }
            } catch (err) {
                console.error("Comment error:", err);
            } finally {
                commentSubmit.disabled = false;
            }
        }
    });
}

async function loadMarketPrices(searchTerm = "") {
    const marketBox = document.getElementById("marketData");
    if (!marketBox) return;

    try {
        const params = new URLSearchParams();
        if (searchTerm.trim()) {
            params.set("commodity", searchTerm.trim());
        }

        marketBox.className = "";
        marketBox.innerHTML = searchTerm.trim()
            ? "Loading live market prices..."
            : "Loading all live market prices...";

        const response = await fetch(`${API_BASE_URL}/market?${params}`);
        const data = await response.json();

        if (!response.ok) {
            marketBox.innerHTML = `<p>${escapeHtml(data.message || "Could not load live market prices.")}</p>`;
            return;
        }

        if (!Array.isArray(data.records) || !data.records.length) {
            marketBox.innerHTML = searchTerm.trim()
                ? "<p>No live market price data found for that search.</p>"
                : "<p>No live market price data available.</p>";
            return;
        }

        const rows = data.records.map((item) => `
            <tr>
                <td>${escapeHtml(item.commodity || "Commodity")}</td>
                <td>${escapeHtml(item.market || "Market")}</td>
                <td>${escapeHtml(item.state || "State")}</td>
                <td>${escapeHtml(item.arrival_date || "Date")}</td>
                <td>₹${escapeHtml(item.min_price ?? "--")}</td>
                <td>₹${escapeHtml(item.max_price ?? "--")}</td>
                <td>₹${escapeHtml(item.modal_price ?? "--")}</td>
            </tr>
        `).join("");

        marketBox.innerHTML = `
            <div class="market-table-wrap">
                <table class="market-table">
                    <thead>
                        <tr>
                            <th>Commodity</th>
                            <th>Market</th>
                            <th>State</th>
                            <th>Date</th>
                            <th>Min</th>
                            <th>Max</th>
                            <th>Modal</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    } catch (err) {
        console.error("Market error:", err);
        marketBox.innerHTML = "<p>Could not load live market prices.</p>";
    }
}

function attachMarketSearch() {
    const searchInput = document.getElementById("marketSearch");
    const searchBtn = document.getElementById("marketSearchBtn");
    if (!searchInput || !searchBtn) return;

    searchBtn.addEventListener("click", () => {
        loadMarketPrices(searchInput.value.trim()).catch((error) => console.error("Market prices error:", error));
    });

    searchInput.addEventListener("keydown", (event) => {
        if (event.key === "Enter") {
            loadMarketPrices(searchInput.value.trim()).catch((error) => console.error("Market prices error:", error));
        }
    });
}


// =============================
// HONEST DEFAULTS (before a sensor is connected)
// =============================

function initDashboard() {
    sensorConnected = false;
    connectButton?.removeAttribute("hidden");
    setText("soilScore", "--");
    setText("sensorStatus", "⚪ No Sensor Connected");
    setText("soilMoisture", "--%");
    setText("soilHealthStatus", "Waiting for sensor...");
    setText("soilSuggestion", "No soil readings are available yet.");
    setText("weatherStatus", "🌤 Safe Farming Weather");
    setText("rainChance", "--%");
    document.getElementById("generateSoilCardBtn")?.addEventListener("click", buildSoilHealthCard);
    initLocationSelectors();
    attachManualNpkPreview();
    loadSensorReading().catch((error) => console.error("Sensor reading error:", error));
    sensorRefreshTimer = setInterval(loadSensorReading, 3000);
}

function attachManualNpkPreview() {
    const pairs = [
        ["nValue", "soilCardNitrogen"],
        ["pValue", "soilCardPhosphorus"],
        ["kValue", "soilCardPotassium"]
    ];
    pairs.forEach(([inputId, previewId]) => {
        const input = document.getElementById(inputId);
        input?.addEventListener("input", () => {
            if (!sensorConnected) {
                setText(previewId, input.value.trim() || "--");
            }
        });
    });
}

initDashboard();

function initLocationSelectors() {
    const stateSelect = document.getElementById("farmerState");
    const districtSelect = document.getElementById("farmerDistrict");
    const villageSelect = document.getElementById("farmerVillage");
    if (!stateSelect || !districtSelect || !villageSelect) return;

    indianStates.forEach((state) => stateSelect.add(new Option(state, state)));
    stateSelect.addEventListener("change", async () => {
        districtSelect.replaceChildren(new Option("Loading districts...", ""));
        villageSelect.replaceChildren(new Option("Select district first", ""));
        districtSelect.disabled = true;
        villageSelect.disabled = true;
        const offices = await loadStateLocations(stateSelect.value);
        const districts = [...new Set(offices.map((office) => office.District).filter(Boolean))].sort((a, b) =>
            a.localeCompare(b, undefined, { sensitivity: "base" })
        );
        districtSelect.replaceChildren(
            new Option(districts.length ? "Select district" : "No districts loaded", ""),
            ...districts.map((district) => new Option(district, district))
        );
        districtSelect.disabled = districts.length === 0;
    });
    districtSelect.addEventListener("change", async () => {
        villageSelect.replaceChildren(new Option("Loading villages...", ""));
        villageSelect.disabled = true;
        const villages = await loadDistrictVillages(districtSelect.value);
        villageSelect.replaceChildren(
            new Option(villages.length ? "Select village" : "No villages found", ""),
            ...villages.map((village) => new Option(village, village))
        );
        villageSelect.disabled = villages.length === 0;
    });
}

async function loadStateLocations(state) {
    if (!state) return [];
    if (locationCache.has(state)) return locationCache.get(state);
    try {
        const response = await fetch("https://countriesnow.space/api/v0.1/countries/state/cities", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ country: "India", state })
        });
        const data = await response.json();
        const offices = (data.data || []).map((city) => ({ District: city, Name: city }));
        locationCache.set(state, offices);
        return offices;
    } catch (error) {
        console.error("Location options error:", error);
        return [];
    }
}

async function loadDistrictVillages(district) {
    try {
        const response = await fetch(`https://api.postalpincode.in/postoffice/${encodeURIComponent(district)}`);
        const data = await response.json();
        const villages = [...new Set((data[0]?.PostOffice || []).map((office) => office.Name).filter(Boolean))];

        villages.sort((left, right) =>
            left.localeCompare(right, undefined, { sensitivity: "base" })
        );

        return villages;
    } catch (error) {
        console.error("Village options error:", error);
        return [];
    }
}


// =============================
// AI ASSISTANT (with live location + weather)
// =============================

async function askAI() {
    const input = document.getElementById("chatInput");
    const answerBox = document.getElementById("chatAnswer");
    const askButton = document.getElementById("askAiBtn");
    const question = input.value.trim();

    if (!question) {
        answerBox.textContent = "Please type a question first.";
        return;
    }

    // Pull location + weather already shown on the dashboard
    const city = document.getElementById("city")?.textContent || "";
    const district = document.getElementById("district")?.textContent || "";
    const state = document.getElementById("state")?.textContent || "";
    const temp = document.getElementById("temperature")?.textContent || "";
    const humidity = document.getElementById("humidity")?.textContent || "";
    const condition = document.getElementById("condition")?.textContent || "";
    const nitrogen = document.getElementById("nitrogen")?.textContent || "--";
    const phosphorus = document.getElementById("phosphorus")?.textContent || "--";
    const potassium = document.getElementById("potassium")?.textContent || "--";

    // Build a question that already includes the farmer's real context
    const fullQuestion = `
${question}

Farmer's current details (use these directly, do NOT ask for them):
- Location: ${city}, ${district}, ${state}
- Temperature: ${temp}
- Humidity: ${humidity}
- Weather: ${condition}
- Live soil NPK: N ${nitrogen}, P ${phosphorus}, K ${potassium}
`;

    answerBox.style.whiteSpace = "normal";
    answerBox.textContent = "Thinking...";
    askButton.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/ai/chat`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ question: fullQuestion })
        });

        const data = await response.json().catch(() => ({}));

        if (response.ok && data.success && data.answer) {
            answerBox.innerHTML = formatMarkdown(data.answer);
        } else {
            answerBox.textContent = data.message || `Assistant request failed (${response.status}).`;
        }

    } catch (err) {
        console.error("AI error:", err);
        answerBox.textContent = "Could not reach the AI assistant. Check that the backend is running.";
    } finally {
        askButton.disabled = false;
    }
}


function formatMarkdownLine(inputLine) {
    const line = inputLine.endsWith("\r") ? inputLine.slice(0, -1) : inputLine;
    const listLine = line.trimStart();

    if (listLine.startsWith("- ") || listLine.startsWith("* ")) {
        return { html: `<li>${formatInlineMarkdown(listLine.slice(2))}</li>`, isListItem: true };
    }
    const heading = [
        ["#### ", "h4"],
        ["### ", "h4"],
        ["## ", "h3"],
        ["# ", "h3"]
    ].find(([prefix]) => line.startsWith(prefix));
    if (heading) {
        return {
            html: `<${heading[1]}>${formatInlineMarkdown(line.slice(heading[0].length))}</${heading[1]}>`,
            isListItem: false
        };
    }
    if (line === "---") return { html: "<hr>", isListItem: false };

    return { html: formatInlineMarkdown(line), isListItem: false };
}

function formatInlineMarkdown(text) {
    return escapeHtml(text).replace(/\*\*([^*\r\n]+)\*\*/g, "<b>$1</b>");
}

// Turns the AI's markdown (###, **bold**, * bullets, ---) into clean HTML.
function formatMarkdown(text) {
    const wrappedLines = [];
    let listItems = [];

    for (const inputLine of String(text || "").split("\n")) {
        const formattedLine = formatMarkdownLine(inputLine);
        if (formattedLine.isListItem) {
            listItems.push(formattedLine.html);
            continue;
        }

        if (listItems.length > 0) {
            wrappedLines.push(`<ul>${listItems.join("")}</ul>`);
            listItems = [];
        }
        if (formattedLine.html.trim() === "") continue;
        const isBlock = /^<(h3|h4|hr)\b/i.test(formattedLine.html);
        wrappedLines.push(isBlock ? formattedLine.html : `<p>${formattedLine.html}</p>`);
    }

    if (listItems.length > 0) {
        wrappedLines.push(`<ul>${listItems.join("")}</ul>`);
    }

    return wrappedLines.join("");
}


// =============================
// DISEASE DETECTION
// =============================

let diseaseCameraStream = null;
let capturedDiseaseFile = null;

function previewDisease() {
    const file = document.getElementById("diseaseImage").files[0];
    const preview = document.getElementById("diseasePreview");
    capturedDiseaseFile = null;
    if (currentDiseasePreviewUrl) {
        URL.revokeObjectURL(currentDiseasePreviewUrl);
        currentDiseasePreviewUrl = null;
    }
    if (!file) {
        preview.hidden = true;
        preview.style.display = "none";
        return;
    }
    currentDiseasePreviewUrl = URL.createObjectURL(file);
    preview.src = currentDiseasePreviewUrl;
    preview.hidden = false;
    preview.style.display = "block";
}

async function startDiseaseCamera() {
    const camera = document.getElementById("diseaseCamera");
    const captureButton = document.getElementById("captureCameraBtn");
    const resultBox = document.getElementById("diseaseResult");

    if (!navigator.mediaDevices?.getUserMedia) {
        resultBox.textContent = "Camera access is not supported. Use the image upload option.";
        return;
    }

    try {
        diseaseCameraStream = await navigator.mediaDevices.getUserMedia({
            video: { facingMode: { ideal: "environment" } },
            audio: false
        });
        camera.srcObject = diseaseCameraStream;
        camera.hidden = false;
        captureButton.hidden = false;
    } catch (error) {
        console.error("Camera error:", error);
        resultBox.textContent = "Camera permission was denied or the camera is unavailable.";
    }
}

function captureDiseaseImage() {
    const camera = document.getElementById("diseaseCamera");
    const canvas = document.getElementById("diseaseCanvas");
    const preview = document.getElementById("diseasePreview");
    if (!diseaseCameraStream || !camera.videoWidth) return;

    canvas.width = camera.videoWidth;
    canvas.height = camera.videoHeight;
    canvas.getContext("2d").drawImage(camera, 0, 0, canvas.width, canvas.height);
    canvas.toBlob((blob) => {
        if (!blob) return;
        if (currentDiseasePreviewUrl) {
            URL.revokeObjectURL(currentDiseasePreviewUrl);
            currentDiseasePreviewUrl = null;
        }
        capturedDiseaseFile = new File([blob], "camera-crop.jpg", { type: "image/jpeg" });
        currentDiseasePreviewUrl = URL.createObjectURL(blob);
        preview.src = currentDiseasePreviewUrl;
        preview.hidden = false;
        preview.style.display = "block";
        camera.hidden = true;
        document.getElementById("captureCameraBtn").hidden = true;
        diseaseCameraStream.getTracks().forEach((track) => track.stop());
        diseaseCameraStream = null;
    }, "image/jpeg", 0.92);
}

function compressDiseaseImage(file) {
    return new Promise((resolve, reject) => {
        const image = new Image();
        const objectUrl = URL.createObjectURL(file);
        image.onload = () => {
            const maxDimension = 1600;
            const scale = Math.min(1, maxDimension / Math.max(image.width, image.height));
            const canvas = document.createElement("canvas");
            canvas.width = Math.max(1, Math.round(image.width * scale));
            canvas.height = Math.max(1, Math.round(image.height * scale));
            canvas.getContext("2d").drawImage(image, 0, 0, canvas.width, canvas.height);
            canvas.toBlob((blob) => {
                URL.revokeObjectURL(objectUrl);
                if (!blob) {
                    reject(new Error("Could not prepare the image."));
                    return;
                }
                resolve(blob);
            }, "image/jpeg", 0.82);
        };
        image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error("Could not read the image."));
        };
        image.src = objectUrl;
    });
}

async function detectDisease() {
    const fileInput = document.getElementById("diseaseImage");
    const resultBox = document.getElementById("diseaseResult");
    const detectButton = document.getElementById("detectDiseaseBtn");
    const file = capturedDiseaseFile || fileInput.files[0];

    if (!file) {
        resultBox.textContent = "Please choose an image first.";
        return;
    }

    resultBox.style.whiteSpace = "normal";
    resultBox.textContent = "Preparing image...";
    detectButton.disabled = true;

    try {
        const compressedBlob = await compressDiseaseImage(file);
        const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result.split(",")[1]);
            reader.onerror = () => reject(new Error("The image could not be read."));
            reader.readAsDataURL(compressedBlob);
        });
        resultBox.textContent = "Analyzing crop image...";
        const response = await fetch(`${API_BASE_URL}/ai/disease`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image: base64, mimeType: "image/jpeg" })
        });
        const data = await response.json().catch(() => ({}));
        resultBox.innerHTML = (response.ok && data.success)
            ? formatMarkdown(data.answer)
            : `<strong>Detection failed:</strong> ${escapeHtml(data.message || "The AI service returned no result.")}`;
    } catch (error) {
        console.error("Disease error:", error);
        resultBox.textContent = error.message || "Could not analyze this image.";
    } finally {
        detectButton.disabled = false;
    }
}

document.getElementById("startCameraBtn")?.addEventListener("click", startDiseaseCamera);
document.getElementById("captureCameraBtn")?.addEventListener("click", captureDiseaseImage);

