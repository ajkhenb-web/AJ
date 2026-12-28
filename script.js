
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.5/firebase-app.js";

import {
  getAuth,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile
} from "https://www.gstatic.com/firebasejs/10.12.5/firebase-auth.js";

// FIREBASE CONFIG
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
const googleProvider = new GoogleAuthProvider();

googleProvider.setCustomParameters({
  prompt: "select_account"
});

// HOME PAGE REDIRECT
const HOME_URL =
  "https://sites.google.com/view/ajkhendballares/home";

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
let isLoading = false;

// REDIRECT AFTER SUCCESS
function goToHome() {
  window.location.assign(HOME_URL);
}

// MESSAGE
function showMessage(text, type = "error") {
  message.textContent = text;
  message.className = `message ${type}`;
}

// LOADING
function setLoading(state, text = "") {
  isLoading = state;

  submitBtn.disabled = state;
  googleBtn.disabled = state;

  submitBtn.textContent = state
    ? text
    : isSignup
      ? "CREATE ACCOUNT ↗"
      : "LOG IN ↗";
}

// SIGN UP TAB
signupTab.addEventListener("click", () => {
  if (isLoading) return;

  isSignup = true;

  signupTab.classList.add("active");
  loginTab.classList.remove("active");

  nameField.style.display = "block";
  fullName.required = true;

  subtitle.textContent =
    "Create your account and become part of AJKHEN.";

  password.autocomplete = "new-password";

  message.textContent = "";
  setLoading(false);
});

// LOGIN TAB
loginTab.addEventListener("click", () => {
  if (isLoading) return;

  isSignup = false;

  loginTab.classList.add("active");
  signupTab.classList.remove("active");

  nameField.style.display = "none";
  fullName.required = false;

  subtitle.textContent =
    "Welcome back. Log in to your AJKHEN account.";

  password.autocomplete = "current-password";

  message.textContent = "";
  setLoading(false);
});

// EMAIL SIGN UP / LOGIN
authForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (isLoading) return;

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

  setLoading(
    true,
    isSignup ? "CREATING ACCOUNT..." : "LOGGING IN..."
  );

  message.textContent = "";

  try {
    if (isSignup) {
      const credential = await createUserWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );

      try {
        await updateProfile(credential.user, {
          displayName: userName
        });
      } catch (profileError) {
        console.error("Profile update failed:", profileError);
      }

    } else {
      await signInWithEmailAndPassword(
        auth,
        userEmail,
        userPassword
      );
    }

    showMessage("SUCCESS! REDIRECTING HOME...", "success");

    // AUTOMATIC REDIRECT
    goToHome();

  } catch (error) {
    console.error(error);

    const errors = {
      "auth/email-already-in-use":
        "This email is already registered.",
      "auth/invalid-email":
        "Please enter a valid email address.",
      "auth/weak-password":
        "Password must be at least 6 characters.",
      "auth/user-not-found":
        "Account not found.",
      "auth/wrong-password":
        "Incorrect password.",
      "auth/invalid-credential":
        "Invalid email or password.",
      "auth/too-many-requests":
        "Too many attempts. Try again later.",
      "auth/network-request-failed":
        "Check your internet connection."
    };

    showMessage(
      errors[error.code] || "Authentication failed. Please try again."
    );

    setLoading(false);
  }
});

// GOOGLE SIGN IN
googleBtn.addEventListener("click", async () => {
  if (isLoading) return;

  setLoading(true, "CONNECTING TO GOOGLE...");
  message.textContent = "";

  try {
    await signInWithPopup(auth, googleProvider);

    showMessage("GOOGLE SIGN-IN SUCCESSFUL!", "success");

    // AUTOMATIC REDIRECT
    goToHome();

  } catch (error) {
    console.error(error);

    const errors = {
      "auth/popup-closed-by-user":
        "Google sign-in was cancelled.",
      "auth/popup-blocked":
        "Allow pop-ups and try again.",
      "auth/unauthorized-domain":
        "This domain is not authorized in Firebase.",
      "auth/network-request-failed":
        "Check your internet connection."
    };

    showMessage(
      errors[error.code] || "Google sign-in failed. Please try again."
    );

    setLoading(false);
  }
});
