import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return Response.json(
        {
          success: false,
          error: "Not authenticated",
        },
        { status: 401 }
      );
    }

    // Get a few recent interviews to compare user IDs
    const recentInterviews = await db
      .collection("interviews")
      .orderBy("createdAt", "desc")
      .limit(10)
      .get();

    const interviewData = recentInterviews.docs.map((doc) => ({
      id: doc.id,
      userId: doc.data().userId,
      role: doc.data().role,
      createdAt: doc.data().createdAt,
    }));

    // Get user's specific interviews
    const userInterviews = await db
      .collection("interviews")
      .where("userId", "==", user.id)
      .limit(5)
      .get();

    const userInterviewData = userInterviews.docs.map((doc) => ({
      id: doc.id,
      userId: doc.data().userId,
      role: doc.data().role,
      createdAt: doc.data().createdAt,
    }));

    return Response.json(
      {
        success: true,
        currentUser: {
          id: user.id,
          email: user.email,
          name: user.name,
        },
        recentInterviews: interviewData,
        userInterviews: userInterviewData,
        userIdComparison: {
          currentUserId: user.id,
          userIdLength: user.id.length,
          recentInterviewUserIds: interviewData.map((i) => ({
            id: i.userId,
            length: i.userId?.length,
            matches: i.userId === user.id,
          })),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error in debug endpoint:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
