import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import firebaseConfigData from '../firebase-applet-config.json';

// Firebase configuration
// Prioritize the auto-generated config file as it's the most reliable source in this environment
const firebaseConfig = {
  apiKey: firebaseConfigData.apiKey || import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: firebaseConfigData.authDomain || import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: firebaseConfigData.projectId || import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: firebaseConfigData.appId || import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: firebaseConfigData.storageBucket || import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: firebaseConfigData.messagingSenderId || import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

const firestoreDatabaseId = firebaseConfigData.firestoreDatabaseId || import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;

// Initialize Firebase SDK safely
let app;
let auth;
let db;

try {
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes('PLACEHOLDER')) {
    throw new Error('Firebase API Key is missing or invalid.');
  }
  
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  
  // Use the specific database ID from config
  const dbId = firestoreDatabaseId || '(default)';
  console.log(`[Firebase] Initializing with Project: ${firebaseConfig.projectId}, Database: ${dbId}`);
  db = getFirestore(app, dbId);
} catch (error) {
  console.error('Firebase initialization failed:', error);
  // Create dummy objects to prevent immediate crashes
  app = { name: '[DEFAULT]', options: {}, automaticDataCollectionEnabled: false };
  // Mock auth and db with minimal required structure
  auth = { onAuthStateChanged: (cb: any) => { cb(null); return () => {}; }, currentUser: null } as any;
  db = { type: 'mock' } as any;
}

export { auth, db };
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);
