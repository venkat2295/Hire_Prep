// Clear old session script - run this in browser console
console.log("Clearing old Firebase session data...");

// Clear localStorage
localStorage.clear();
console.log("✅ localStorage cleared");

// Clear sessionStorage
sessionStorage.clear();
console.log("✅ sessionStorage cleared");

// Clear IndexedDB (Firebase uses this)
if ("indexedDB" in window) {
  indexedDB.databases().then((databases) => {
    databases.forEach((db) => {
      if (
        db.name.includes("firebase") ||
        db.name.includes("firebaseLocalStorage")
      ) {
        indexedDB.deleteDatabase(db.name);
        console.log(`✅ Deleted IndexedDB: ${db.name}`);
      }
    });
  });
}

console.log("🔄 Please refresh the page after Firebase services are enabled");
console.log("📋 Make sure to:");
console.log("1. Enable Firestore Database in Firebase Console");
console.log("2. Enable Authentication > Email/Password in Firebase Console");
console.log("3. Refresh this page");

export {};
