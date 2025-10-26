// Test Firebase configuration
import { auth } from "../firebase/client";
import { onAuthStateChanged } from "firebase/auth";

console.log(
  "Firebase Auth Domain:",
  process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN
);
console.log(
  "Firebase Project ID:",
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
);
console.log(
  "Firebase API Key exists:",
  !!process.env.NEXT_PUBLIC_FIREBASE_API_KEY
);

// Test auth connection
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("User is signed in:", user.uid);
  } else {
    console.log("User is signed out");
  }
});

export default function FirebaseTest() {
  return <div>Check console for Firebase configuration</div>;
}
