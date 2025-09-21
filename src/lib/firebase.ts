import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getAnalytics, isSupported } from "firebase/analytics";

// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  projectId: "studio-1729928875-91243",
  appId: "1:9407258553:web:0a5a4023b3170093682068",
  apiKey: "AIzaSyB6DOgyNOfkZrp9_lgO4P4pjyW_Ut56Awk",
  authDomain: "studio-1729928875-91243.firebaseapp.com",
  storageBucket: "studio-1729928875-91243.appspot.com",
  messagingSenderId: "9407258553"
};


// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

// Initialize Analytics if running in the browser
let analytics;
if (typeof window !== 'undefined') {
  isSupported().then(yes => {
    if (yes) {
      analytics = getAnalytics(app);
    }
  });
}


export { app, auth, db, storage, analytics };
