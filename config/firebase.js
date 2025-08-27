// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyBDVO2CEeguXElUR0UtC6V5HVZisPTYVkE",
  authDomain: "meu-condominio-app-a76d2.firebaseapp.com",
  projectId: "meu-condominio-app-a76d2",
  storageBucket: "meu-condominio-app-a76d2.firebasestorage.app",
  messagingSenderId: "289279272758",
  appId: "1:289279272758:web:d78ab1c55243139adb7597",
  measurementId: "G-K7ERM61Y34"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);