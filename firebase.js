// Import the functions you need from the SDKs you need
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// TODO: Replace this object with your actual Firebase project configuration
// You can find this in your Firebase Console -> Project Settings -> General -> Your apps (Web app)
const firebaseConfig = {
    apiKey: "AIzaSyBzrfLiCZbs4HmPuRCJ4lK9ciKeuMHWxaY",
    authDomain: "amman-studio-23246.firebaseapp.com",
    projectId: "amman-studio-23246",
    storageBucket: "amman-studio-23246.firebasestorage.app",
    messagingSenderId: "978524228473",
    appId: "1:978524228473:web:de3dcfe92072f6eb42bda8"
  };

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Cloud Firestore and get a reference to the service
const db = getFirestore(app);

// Export the database so it can be used in booking.js and Admin.js
export { db };