import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// TODO: Replace with your Firebase config
const firebaseConfig = {
    apiKey: "AIzaSyAUU08JHdA4FbLfLCTiDJK_VRxLseSecMA",
    authDomain: "paw-planet-community.firebaseapp.com",
    projectId: "paw-planet-community",
    storageBucket: "paw-planet-community.firebasestorage.app",
    messagingSenderId: "82712903951",
    appId: "1:82712903951:web:b6c1e25cf104b40ef27e7a",
    measurementId: "G-ENNT5CM6LF"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);

export default app;
