import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyC1U0gEIDjtA9c6JnGV29uFGVYquFkiT6A",
  authDomain: "restaurant-app-c8bc5.firebaseapp.com",
  projectId: "restaurant-app-c8bc5",
  storageBucket: "restaurant-app-c8bc5.firebasestorage.app",
  messagingSenderId: "909909963892",
  appId: "1:909909963892:web:96363cda7b3c32e0448d21"
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);