import { initializeApp } from '@react-native-firebase/app';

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
const app = initializeApp(firebaseConfig); 

export default app;