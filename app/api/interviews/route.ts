import { db } from "@/firebase/admin";
import { getCurrentUser } from "@/lib/actions/auth.action";

interface Interview {
  id: string;
  userId: string;
  role: string;
  type: string;
  level: string;
  techstack: string[];
  questions: string[];
  finalized: boolean;
  coverImage: string;
  createdAt: string;
}

export async function GET() {
  try {
    const user = await getCurrentUser();

    console.log("=== INTERVIEWS API DEBUG ===");
    console.log("Current user:", JSON.stringify(user, null, 2));

    if (!user) {
      console.log("No user found in session");
      return Response.json(
        {
          success: false,
          error: "Unauthorized",
        },
        { status: 401 }
      );
    }

    console.log(
      "User ID details:",
      JSON.stringify({
        id: user.id,
        length: user.id.length,
        charCodes: Array.from(user.id).map((c) => c.charCodeAt(0)),
        normalized: user.id.trim(),
      })
    );

    console.log("Querying interviews for user ID:", user.id);

    // Fetch interviews for the current user
    const interviewsSnapshot = await db
      .collection("interviews")
      .where("userId", "==", user.id)
      .orderBy("createdAt", "desc")
      .get();

    const interviews = interviewsSnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Interview[];

    console.log("Found", interviews.length, "interviews for user");
    console.log(
      "Interview user IDs:",
      interviews.map((i) => i.userId)
    );

    // Additional debugging: Check if there are interviews with similar user IDs
    const allRecentInterviews = await db
      .collection("interviews")
      .orderBy("createdAt", "desc")
      .limit(20)
      .get();

    const potentialMatches = allRecentInterviews.docs
      .map((doc) => ({
        id: doc.id,
        userId: doc.data().userId,
        role: doc.data().role,
      }))
      .filter((interview) => {
        const userId = interview.userId;
        return (
          userId &&
          (userId === user.id ||
            userId.trim() === user.id ||
            user.id.trim() === userId ||
            userId.trim() === user.id.trim())
        );
      });

    console.log("Potential user ID matches found:", potentialMatches.length);
    console.log("Potential matches:", potentialMatches);

    return Response.json(
      {
        success: true,
        interviews,
        debug: {
          currentUserId: user.id,
          currentUserIdLength: user.id.length,
          foundInterviewsCount: interviews.length,
          potentialMatches: potentialMatches,
          allUserIds: allRecentInterviews.docs
            .map((doc) => doc.data().userId)
            .slice(0, 10),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error fetching interviews:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
