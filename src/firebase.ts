import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider, signInWithPopup, signOut } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Firebase configuration using environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
};

// Check for missing configuration
const missingKeys = Object.entries(firebaseConfig)
  .filter(([_, value]) => !value)
  .map(([key]) => key);

if (missingKeys.length > 0 && import.meta.env.DEV) {
  console.warn(`Missing Firebase configuration keys: ${missingKeys.join(', ')}. Please set them in your environment variables.`);
}

// Initialize Firebase SDK safely
let app;
let auth;
let db;

try {
  if (!firebaseConfig.apiKey || firebaseConfig.apiKey.includes('PLACEHOLDER')) {
    throw new Error('Firebase API Key is missing or invalid. Please set VITE_FIREBASE_API_KEY in the Secrets panel.');
  }
  app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app, import.meta.env.VITE_FIREBASE_FIRESTORE_DATABASE_ID || '(default)');
} catch (error) {
  console.error('Firebase initialization failed:', error);
  // Create dummy objects to prevent immediate crashes
  app = { name: '[DEFAULT]', options: {}, automaticDataCollectionEnabled: false };
  // Mock auth and db with minimal required structure
  auth = { onAuthStateChanged: (cb: any) => { cb(null); return () => {}; }, currentUser: null } as any;
  db = {} as any;
}

export { auth, db };
export const googleProvider = new GoogleAuthProvider();

export const signInWithGoogle = () => signInWithPopup(auth, googleProvider);
export const logout = () => signOut(auth);
