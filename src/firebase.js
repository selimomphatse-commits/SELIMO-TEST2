import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyDGhrgBsjlM8Ca4qYqBtD_hM0XKRVb3nLQ",
  authDomain: "monyamane-6a1f5.firebaseapp.com",
  projectId: "monyamane-6a1f5",
  storageBucket: "monyamane-6a1f5.firebasestorage.app",
  messagingSenderId: "52664400715",
  appId: "1:52664400715:web:14fc862f8803d8b4adc6ce",
  measurementId: "G-2ZEY5TKP3Q"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);