import {initializeApp} from "firebase/app";
import {getAuth, browserLocalPersistence, setPersistence} from "firebase/auth";
import {getFirestore} from "firebase/firestore";

// Firebase web configuration is public; access is enforced by Authentication and Firestore rules.
const app=initializeApp({
  apiKey:"AIzaSyBg7UWGcI7HAwFjRI-RY3gsFyFpVL4PuLg",
  authDomain:"futo-maps.firebaseapp.com",
  projectId:"futo-maps",
  storageBucket:"futo-maps.firebasestorage.app",
  messagingSenderId:"221993345796",
  appId:"1:221993345796:web:bdb7fc583e9e7e43732651"
});
export const auth=getAuth(app);
export const db=getFirestore(app);
export const persistenceReady=setPersistence(auth,browserLocalPersistence);
