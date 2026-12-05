import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
    apiKey: "AIzaSyCqhBtWhPhvwX_Swyy01Py0EFmKRxymeuU",
    authDomain: "gram-scheme-finder.firebaseapp.com",
    projectId: "gram-scheme-finder",
    storageBucket: "gram-scheme-finder.firebasestorage.app",
    messagingSenderId: "555422200342",
    appId: "1:555422200342:web:eb0c6d963dca0880c6fb37",
    measurementId: "G-26L70C0PW8"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);
export const auth = getAuth(app);