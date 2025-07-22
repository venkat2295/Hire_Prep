// Import the functions you need from the SDKs you need
import { getApps, initializeApp, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyA42mFeeIyWhhsTQt3nSnqVr5EOJ7RodEg",
  authDomain: "prepwise-ec3a1.firebaseapp.com",
  projectId: "prepwise-ec3a1",
  storageBucket: "prepwise-ec3a1.firebasestorage.app",
  messagingSenderId: "638408643156",
  appId: "1:638408643156:web:d1fa04faf9adbfd84853c1",
  measurementId: "G-WJ8GF120XZ"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();


export const auth = getAuth(app);
export const db = getFirestore(app);
