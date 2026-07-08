import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: "AIzaSyBOlbYHJdAb1tcEHW-_vT2b8-CnZdYTdtI",
  authDomain: "monster-burger-aac9b.firebaseapp.com",
  projectId: "monster-burger-aac9b",
  storageBucket: "monster-burger-aac9b.firebasestorage.app",
  messagingSenderId: "766220466657",
  appId: "1:766220466657:web:c8c60c05b2ab40cc11faa0",
};

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);