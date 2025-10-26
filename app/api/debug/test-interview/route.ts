import { db } from "@/firebase/admin";

export async function POST(request: Request) {
  try {
    const { userId } = await request.json();

    if (!userId) {
      return Response.json(
        {
          success: false,
          error: "User ID is required",
        },
        { status: 400 }
      );
    }

    // Create a test interview with the provided user ID
    const testInterview = {
      role: "Test Engineer",
      type: "technical",
      level: "senior",
      techstack: ["JavaScript", "React"],
      questions: [
        "What is React?",
        "Explain JavaScript closures",
        "How do you handle state management?",
      ],
      userId: userId,
      finalized: true,
      coverImage: "facebook.png",
      createdAt: new Date().toISOString(),
    };

    console.log("Creating test interview for user:", userId);
    const docRef = await db.collection("interviews").add(testInterview);
    console.log("Test interview created with ID:", docRef.id);

    return Response.json(
      {
        success: true,
        interviewId: docRef.id,
        userId: userId,
        message: "Test interview created successfully",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Error creating test interview:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}
