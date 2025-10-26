import { db } from "@/firebase/admin";

export async function GET() {
  try {
    console.log("=== DEBUG: All Interviews ===");

    // Get all interviews to see user IDs
    const allInterviews = await db.collection("interviews").limit(10).get();

    const interviewData = allInterviews.docs.map((doc) => {
      const data = doc.data();
      return {
        id: doc.id,
        userId: data.userId,
        userIdLength: data.userId?.length,
        userIdCharCodes: Array.from(String(data.userId || "")).map((c) =>
          c.charCodeAt(0)
        ),
        role: data.role,
        createdAt: data.createdAt,
      };
    });

    // Get unique user IDs
    const uniqueUserIds = [
      ...new Set(allInterviews.docs.map((doc) => doc.data().userId)),
    ];

    console.log("All interviews:", interviewData);
    console.log("Unique user IDs:", uniqueUserIds);

    return Response.json(
      {
        success: true,
        allInterviews: interviewData,
        uniqueUserIds,
        totalInterviews: allInterviews.docs.length,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Debug error:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
