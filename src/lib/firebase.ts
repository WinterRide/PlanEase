// Import the functions you need from the SDKs you need
import { getApp, getApps, initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries
import { getAuth } from 'firebase/auth';
import { getFirestore } from "firebase/firestore"

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAoWJqo_6_TG-qYMRu12-DFFb5x-suUXmg",
  authDomain: "planease-30fe6.firebaseapp.com",
  projectId: "planease-30fe6",
  storageBucket: "planease-30fe6.appspot.com",
  messagingSenderId: "605938543078",
  appId: "1:605938543078:web:57fcb3f854156e422b8e27",
  measurementId: "G-PEQ7RG9RXH"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app)
const db = getFirestore(app);
export {app, auth, db}
