// Script to fix authentication issues
// Run this in browser console on localhost:3000

console.log("🔧 Fixing authentication issues...");

// 1. Clear old session cookies
document.cookie.split(";").forEach(function (c) {
  document.cookie = c
    .replace(/^ +/, "")
    .replace(/=.*/, "=;expires=" + new Date().toUTCString() + ";path=/");
});

// 2. Clear localStorage
localStorage.clear();

// 3. Clear sessionStorage
sessionStorage.clear();

console.log("✅ Cleared all old session data");
console.log("🔄 Please refresh the page and try signing in again");
console.log("⚠️  Make sure Firestore API is enabled in Firebase Console:");
console.log(
  "   https://console.developers.google.com/apis/api/firestore.googleapis.com/overview?project=hireprep-ec3a1"
);
