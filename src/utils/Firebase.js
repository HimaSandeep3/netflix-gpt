import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

// These values identify the Firebase project and are public by design.
const firebaseConfig = {
  apiKey: "AIzaSyBDLanNqJ8KV9mb8cLEjHPfYMtVbyXD5Ro",
  authDomain: "netflixgpt-71d6a.firebaseapp.com",
  projectId: "netflixgpt-71d6a",
  storageBucket: "netflixgpt-71d6a.firebasestorage.app",
  messagingSenderId: "807168027794",
  appId: "1:807168027794:web:ad7875fa4cc7d2b532ca4b",
};

export const auth = getAuth(initializeApp(firebaseConfig));
