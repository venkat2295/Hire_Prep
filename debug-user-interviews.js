// Debug script to test user ID matching between VAPI generation and interview retrieval
import { db } from "./firebase/admin.js";
import { getCurrentUser } from "./lib/actions/auth.action.js";

async function debugUserInterviews() {
  console.log("=== DEBUGGING USER INTERVIEW MATCHING ===");

  try {
    // Get all interviews to see what user IDs exist
    const allInterviews = await db.collection("interviews").limit(10).get();

    console.log("All recent interviews:");
    allInterviews.docs.forEach((doc) => {
      const data = doc.data();
      console.log(`- Interview ID: ${doc.id}`);
      console.log(
        `  User ID: "${data.userId}" (length: ${data.userId?.length})`
      );
      console.log(`  Role: ${data.role}`);
      console.log(`  Created: ${data.createdAt}`);
      console.log(
        `  Character codes: [${Array.from(data.userId || "")
          .map((c) => c.charCodeAt(0))
          .join(", ")}]`
      );
      console.log("");
    });

    // Check unique user IDs
    const userIds = new Set();
    allInterviews.docs.forEach((doc) => {
      const userId = doc.data().userId;
      if (userId) userIds.add(userId);
    });

    console.log("Unique user IDs found:");
    userIds.forEach((userId) => {
      console.log(`- "${userId}" (length: ${userId.length})`);
    });
  } catch (error) {
    console.error("Debug error:", error);
  }
}

debugUserInterviews();
