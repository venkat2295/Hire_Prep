import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";

export async function GET() {
  try {
    console.log("=== END-TO-END USER ID DEBUG ===");

    // Get current authenticated user
    const sessionUser = await getCurrentUser();
    console.log("Session user:", JSON.stringify(sessionUser, null, 2));

    if (!sessionUser) {
      return Response.json(
        {
          success: false,
          error: "Not authenticated",
        },
        { status: 401 }
      );
    }

    // Test 1: Get all recent interviews to see what user IDs exist
    const allInterviews = await db
      .collection("interviews")
      .orderBy("createdAt", "desc")
      .limit(10)
      .get();
    const allInterviewData = allInterviews.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        userIdLength: data.userId?.length,
        role: data.role,
        createdAt: data.createdAt,
        matchesSessionUser: data.userId === sessionUser.id,
      };
    });

    // Test 2: Get user's specific interviews using exact query
    const userInterviews = await db
      .collection("interviews")
      .where("userId", "==", sessionUser.id)
      .orderBy("createdAt", "desc")
      .limit(5)
      .get();

    const userInterviewData = userInterviews.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        role: data.role,
        createdAt: data.createdAt,
      };
    });

    // Test 3: Character-level analysis of user IDs
    const uniqueUserIds = [
      ...new Set(allInterviews.docs.map((doc) => doc.data().userId)),
    ];
    const userIdAnalysis = uniqueUserIds.map((userId) => ({
      userId,
      length: userId?.length,
      charCodes: Array.from(String(userId || "")).map((c) => c.charCodeAt(0)),
      matchesSession: userId === sessionUser.id,
      normalized: String(userId || "").trim(),
    }));

    // Test 4: Create a test interview and immediately retrieve it
    const testInterview = {
      role: "DEBUG Test Role",
      type: "technical",
      level: "senior",
      techstack: ["Debug"],
      questions: ["Debug question?"],
      userId: sessionUser.id,
      finalized: true,
      coverImage: "debug.png",
      createdAt: new Date().toISOString(),
    };

    const testDocRef = await db.collection("interviews").add(testInterview);
    console.log("Test interview created with ID:", testDocRef.id);

    // Immediately try to retrieve the test interview
    const retrieveTest = await db
      .collection("interviews")
      .where("userId", "==", sessionUser.id)
      .where("role", "==", "DEBUG Test Role")
      .limit(1)
      .get();

    const testRetrievalResult = retrieveTest.docs.map((doc) => ({
      id: doc.id,
      userId: doc.data().userId,
      role: doc.data().role,
    }));

    console.log("Debug results:", {
      sessionUserId: sessionUser.id,
      allInterviewsCount: allInterviewData.length,
      userInterviewsCount: userInterviewData.length,
      testRetrievalCount: testRetrievalResult.length,
    });

    return Response.json(
      {
        success: true,
        sessionUser: {
          id: sessionUser.id,
          email: sessionUser.email,
          name: sessionUser.name,
          idLength: sessionUser.id.length,
          idCharCodes: Array.from(sessionUser.id).map((c) => c.charCodeAt(0)),
        },
        allInterviews: allInterviewData,
        userInterviews: userInterviewData,
        userIdAnalysis,
        testInterviewCreated: testDocRef.id,
        testRetrievalResult,
        summary: {
          totalInterviews: allInterviewData.length,
          userOwnedInterviews: userInterviewData.length,
          matchingUserIds: userIdAnalysis.filter((u) => u.matchesSession)
            .length,
          testCreationSuccess: testRetrievalResult.length > 0,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Debug error:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 }
    );
  }
}
