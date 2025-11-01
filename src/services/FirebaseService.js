import { initializeApp } from "firebase/app";
import { getAuth, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirestore, collection, addDoc, query, where, getDocs, deleteDoc, doc } from "firebase/firestore";

// Firebase config
const firebaseConfig = {
  apiKey: "YOUR_API_KEY",
  authDomain: "monyamane-6a1f5.firebaseapp.com",
  projectId: "monyamane-6a1f5",
  storageBucket: "monyamane-6a1f5.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

// Auth functions
export const loginUser = (email, password) => signInWithEmailAndPassword(auth, email, password);
export const signupUser = (email, password) => createUserWithEmailAndPassword(auth, email, password);
export const logoutUser = () => signOut(auth);

// Firestore functions
const reviewsCollection = collection(db, "reviews");

export const addReview = async ({ restaurantId, userEmail, comment, rating }) => {
  const docRef = await addDoc(reviewsCollection, {
    restaurantId,
    user: userEmail,
    comment,
    rating,
    createdAt: new Date().toISOString(),
  });
  return docRef.id;
};

export const getReviewsByRestaurant = async (restaurantId) => {
  const q = query(reviewsCollection, where("restaurantId", "==", restaurantId));
  const snapshot = await getDocs(q);
  return snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
};

export const deleteReview = async (reviewId) => {
  await deleteDoc(doc(db, "reviews", reviewId));
};

export { auth, db };
