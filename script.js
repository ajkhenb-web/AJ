
import { initializeApp } from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged
} from
"https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// FIREBASE CONFIGURATION

const firebaseConfig = {
  apiKey: "AIzaSyDs3iwG4DHBRWz8oe23zjXpmu9h0xmmstk",
  authDomain: "ajkhen.firebaseapp.com",
  projectId: "ajkhen",
  storageBucket: "ajkhen.firebasestorage.app",
  messagingSenderId: "999699217590",
  appId: "1:999699217590:web:3c55a4523107a0dc403a17",
  measurementId: "G-Y6WGNXF0Q2"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({
  prompt: "select_account"
});

// REDIRECT DESTINATION

const REDIRECT_URL = "https://ajkhen.vercel.app/";

// ELEMENTS

const authForm = document.getElementById("authForm");
const signupTab = document.getElementById("signupTab");
const loginTab = document.getElementById("loginTab");
const nameField = document.getElementById("nameField");
const fullName = document.getElementById("fullName");
const email = document.getElementById("email");
const password = document.getElementById("password");
const submitBtn = document.getElementById("submitBtn");
const googleBtn = document.getElementById("googleBtn");
const message = document.getElementById("message");
const subtitle = document.getElementById("subtitle");

let isSignup = true;
let isSubmitting = false;

// MESSAGE DISPLAY

function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message show ${type}`;
}

function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// LOADING STATE

function setLoading(loading, text = "") {
  isSubmitting = loading;

  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  submitBtn.textContent = loading
    ? text
    : isSignup
      ? "CREATE ACCOUNT ↗"
      : "LOG IN ↗";
}

// FIREBASE ERROR HANDLING

function readableError(error) {
  const errors = {
    "auth/email-already-in-use":
      "This email is already registered. Please log in.",

    "auth/invalid-email":
      "Please enter a valid email address.",

    "auth/weak-password":
      "Password must contain at least 6 characters.",

    "auth/user-not-found":
      "No account found with this email.",

    "auth/wrong-password":
      "Incorrect email or password.",

    "auth/invalid-credential":
      "Incorrect email or password.",

    "auth/popup-closed-by-user":
      "Google sign-in was cancelled.",

    "auth/popup-blocked":
      "Popup blocked. Please allow popups and try again.",

    "auth/network-request-failed":
      "Network error. Check your internet connection.",

    "auth/unauthorized-domain":
      "This domain is not authorized in Firebase."
  };

  return errors[error.code] ||
    "Something went wrong. Please try again.";
}

// SWITCH BETWEEN SIGNUP AND LOGIN

function setMode(signup) {
  isSignup = signup;

  signupTab.classList.toggle("active", signup);
  loginTab.classList.toggle("active", !signup);

  nameField.style.display = signup ? "block" : "none";

  fullName.required = signup;

  subtitle.textContent = signup
    ? "Create your account and become part of AJKHEN."
    : "Welcome back. Your AJKHEN experience continues here.";

  submitBtn.textContent = signup
    ? "CREATE ACCOUNT ↗"
    : "LOG IN ↗";

  password.autocomplete = signup
    ? "new-password"
    : "current-password";

  clearMessage();
}

signupTab.addEventListener("click", () => setMode(true));
loginTab.addEventListener("click", () => setMode(false));

// EMAIL SIGNUP AND LOGIN

authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isSubmitting) return;

  const userEmail = email.value.trim();
  const userPassword = password.value.trim();

  if (isSignup && !fullName.value.trim()) {
    showMessage("Please enter your full name.");
    return;
  }

  setLoading(true, isSignup
    ? "CREATING ACCOUNT..."
    : "LOGGING IN...");

  clearMessage();

  try {
    if (isSignup) {
      const result = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      await updateProfile(result.user, {
        displayName: fullName.value.trim()
      });

      showMessage(
        "Account created successfully! Redirecting...",
        "success"
      );

    } else {
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage(
        "Welcome back! Redirecting...",
        "success"
      );
    }

    window.location.replace(REDIRECT_URL);

  } catch (error) {
    showMessage(readableError(error));
    setLoading(false);
  }
});

// GOOGLE SIGNUP / LOGIN

googleBtn.addEventListener("click", async () => {
  if (isSubmitting) return;

  setLoading(true, "PLEASE WAIT...");
  googleBtn.textContent = "CONNECTING TO GOOGLE...";

  clearMessage();

  try {
    const result = await signInWithPopup(
      auth,
      googleProvider
    );

    showMessage(
      `Welcome ${result.user.displayName || ""}! Redirecting...`,
      "success"
    );

    window.location.replace(REDIRECT_URL);

  } catch (error) {
    showMessage(readableError(error));
    setLoading(false);

    googleBtn.innerHTML = `
      <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" alt="">
      CONTINUE WITH GOOGLE
    `;
  }
});

// EXISTING AUTHENTICATED USER

onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.replace(REDIRECT_URL);
  }
});
