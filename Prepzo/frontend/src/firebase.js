
import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyCNJL5hTXKt6cIvrufTDYf5pra5GvS-qm0",
  authDomain: "prepzo-edf17.firebaseapp.com",
  projectId: "prepzo-edf17",
  storageBucket: "prepzo-edf17.firebasestorage.app",
  messagingSenderId: "138026128538",
  appId: "1:138026128538:web:e984c5967ee8d9cb607b23",
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

export default app;
