// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyBjyQF3N73bY0mq8yvhrXLDLAYyz81uYCA",
  authDomain: "aquiestoy-1c943.firebaseapp.com",
  projectId: "aquiestoy-1c943",
  storageBucket: "aquiestoy-1c943.firebasestorage.app",
  messagingSenderId: "934690927598",
  appId: "1:934690927598:web:86a2b91892bf325be794ff",
  measurementId: "G-F92E5SVFPG"
};

// Initialize Firebase
// Export the initialized Firebase app so other modules can use it
export const appFirebase = initializeApp(firebaseConfig);

// (optional) default export for convenience
export default appFirebase;