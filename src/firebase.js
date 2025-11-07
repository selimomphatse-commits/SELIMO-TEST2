// src/firebase.js
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCK-JKA3wtP71WaQ80QhXPDu8Dso5DLQqg",
  authDomain: "test-c08f7.firebaseapp.com",
  projectId: "test-c08f7",
  storageBucket: "test-c08f7.firebasestorage.app",
  messagingSenderId: "410310067137",
  appId: "1:410310067137:web:b066f669f5cb11851ce540",
  measurementId: "G-GFX1Z5T48W"
};
const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export default app;
