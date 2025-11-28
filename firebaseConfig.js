import { initializeApp } from 'firebase/app';
import { initializeAuth, getReactNativePersistence } from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyAMEo9cELQVrYylhaA7kekb35B_rDz3fTY",
  authDomain: "tripplannerapp-1f034.firebaseapp.com",
  projectId: "tripplannerapp-1f034",
  storageBucket: "tripplannerapp-1f034.firebasestorage.app",
  messagingSenderId: "14210480737",
  appId: "1:14210480737:web:b9fdb52b7061514e5e4820"
};

// Initialize Firebase
export const app = initializeApp(firebaseConfig); 
export const auth = initializeAuth(app);