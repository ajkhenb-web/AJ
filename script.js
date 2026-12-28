
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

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

// INITIALIZE FIREBASE
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const provider = new GoogleAuthProvider();

provider.setCustomParameters({
  prompt: "select_account"
});

// REDIRECT DESTINATION
const HOME_URL =
  "https://sites.google.com/view/ajkhendballares/home";

// HTML ELEMENTS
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

// DISPLAY MESSAGE
function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

// CLEAR MESSAGE
function clearMessage() {
  message.textContent = "";
  message.className = "message";
}

// LOADING STATE
function setLoading(loading, text = "PLEASE WAIT...") {
  isSubmitting = loading;
  submitBtn.disabled = loading;
  googleBtn.disabled = loading;

  if (loading) {
    submitBtn.textContent = text;
  } else {
    updateButtonText();
  }
}

// UPDATE BUTTON TEXT
function updateButtonText() {
  submitBtn.textContent = isSignup
    ? "CREATE ACCOUNT ↗"
    : "LOG IN ↗";
}

// SWITCH TO SIGN UP
signupTab.addEventListener("click", () => {
  if (isSubmitting) return;

  isSignup = true;

  signupTab.classList.add("active");
  loginTab.classList.remove("active");

  nameField.style.display = "block";
  fullName.required = true;

  subtitle.textContent =
    "Create your account and become part of AJKHEN.";

  password.autocomplete = "new-password";

  updateButtonText();
  clearMessage();
});

// SWITCH TO LOGIN
loginTab.addEventListener("click", () => {
  if (isSubmitting) return;

  isSignup = false;

  loginTab.classList.add("active");
  signupTab.classList.remove("active");

  nameField.style.display = "none";
  fullName.required = false;

  subtitle.textContent =
    "Welcome back. Log in to your AJKHEN account.";

  password.autocomplete = "current-password";

  updateButtonText();
  clearMessage();
});

// EMAIL SIGN UP AND LOGIN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isSubmitting) return;

  const userEmail = email.value.trim();
  const userPassword = password.value;
  const userName = fullName.value.trim();

  if (isSignup && !userName) {
    showMessage("Please enter your full name.");
    return;
  }

  if (userPassword.length < 6) {
    showMessage("Password must be at least 6 characters.");
    return;
  }

  setLoading(true, isSignup ? "CREATING ACCOUNT..." : "LOGGING IN...");
  clearMessage();

  try {
    if (isSignup) {
      const userCredential =
        await createUserWithEmailAndPassword(
          auth,
          userEmail,
          userPassword
        );

      try {
        await updateProfile(userCredential.user, {
          displayName: userName
        });
      } catch (profileError) {
        console.error("Profile update error:", profileError);
      }

      showMessage("Account created successfully!", "success");

    } else {
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      showMessage("Login successful!", "success");
    }

    window.location.replace(HOME_URL);

  } catch (error) {
    console.error("Authentication error:", error);

    const errors = {
      "auth/email-already-in-use":
        "This email is already registered.",
      "auth/invalid-email":
        "Please enter a valid email address.",
      "auth/weak-password":
        "Please choose a stronger password.",
      "auth/user-not-found":
        "No account found with this email.",
      "auth/wrong-password":
        "Incorrect password. Please try again.",
      "auth/invalid-credential":
        "Invalid email or password.",
      "auth/too-many-requests":
        "Too many attempts. Please try again later.",
      "auth/network-request-failed":
        "Network error. Check your internet connection."
    };

    showMessage(
      errors[error.code] || "Something went wrong. Please try again."
    );

    setLoading(false);
  }
});

// GOOGLE SIGN IN
googleBtn.addEventListener("click", async () => {
  if (isSubmitting) return;

  setLoading(true, "CONNECTING TO GOOGLE...");
  clearMessage();

  try {
    await signInWithPopup(auth, provider);

    showMessage("Google sign-in successful!", "success");

    window.location.replace(HOME_URL);

  } catch (error) {
    console.error("Google sign-in error:", error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",
      "auth/popup-blocked":
        "Your browser blocked the Google sign-in window.",
      "auth/account-exists-with-different-credential":
        "An account already exists with another sign-in method.",
      "auth/unauthorized-domain":
        "This domain is not authorized in Firebase."
    };

    showMessage(
      errors[error.code] || "Google sign-in failed. Please try again."
    );

    setLoading(false);
  }
});

// AUTOMATIC REDIRECT FOR EXISTING LOGGED-IN USERS
onAuthStateChanged(auth, (user) => {
  if (user) {
    window.location.replace(HOME_URL);
  }
});

// INITIAL BUTTON STATE
updateButtonText();
