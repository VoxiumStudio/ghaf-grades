(() => {
  const config = window.GHAF_FIREBASE_CONFIG;
  if (!config || !config.apiKey || config.apiKey.startsWith("PASTE_")) {
    window.GHAF_FIREBASE_ERROR = "Firebase is not configured yet. Add your Web API key in js/firebase-config.js.";
    return;
  }
  try {
    firebase.initializeApp(config);
    window.ghafAuth = firebase.auth();
    window.ghafDb = firebase.database();
  } catch (error) {
    window.GHAF_FIREBASE_ERROR = error.message || "Firebase initialization failed.";
  }
})();