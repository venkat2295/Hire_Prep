import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";

export async function POST(request: Request) {
  try {
    const { testUserId } = await request.json();

    // Get current session user
    const sessionUser = await getCurrentUser();

    console.log("=== USER ID COMPARISON TEST ===");
    console.log("Session user:", JSON.stringify(sessionUser, null, 2));
    console.log("Test user ID:", JSON.stringify(testUserId, null, 2));

    if (sessionUser) {
      console.log("Session user ID details:");
      console.log("- Value:", `"${sessionUser.id}"`);
      console.log("- Length:", sessionUser.id.length);
      console.log(
        "- Char codes:",
        Array.from(sessionUser.id).map((c) => c.charCodeAt(0))
      );
    }

    if (testUserId) {
      const normalizedTestId = String(testUserId).trim();
      console.log("Test user ID details:");
      console.log("- Value:", `"${normalizedTestId}"`);
      console.log("- Length:", normalizedTestId.length);
      console.log(
        "- Char codes:",
        Array.from(normalizedTestId).map((c) => c.charCodeAt(0))
      );
      console.log("- Match:", sessionUser?.id === normalizedTestId);
    }

    // Create test interview with session user ID
    if (sessionUser) {
      const testInterview = {
        role: "Test Role",
        type: "technical",
        level: "senior",
        techstack: ["Test"],
        questions: ["Test question?"],
        userId: sessionUser.id,
        finalized: true,
        coverImage: "test.png",
        createdAt: new Date().toISOString(),
      };

      const docRef = await db.collection("interviews").add(testInterview);
      console.log("Test interview created with session user ID:", docRef.id);

      // Try to retrieve it immediately
      const retrievedInterviews = await db
        .collection("interviews")
        .where("userId", "==", sessionUser.id)
        .limit(1)
        .get();

      console.log(
        "Retrieved interviews count:",
        retrievedInterviews.docs.length
      );

      return Response.json(
        {
          success: true,
          sessionUser,
          testUserId,
          testInterviewId: docRef.id,
          retrievedCount: retrievedInterviews.docs.length,
          match: sessionUser.id === String(testUserId).trim(),
        },
        { status: 200 }
      );
    }

    return Response.json(
      {
        success: false,
        error: "No session user found",
      },
      { status: 401 }
    );
  } catch (error) {
    console.error("Test error:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
