import { db } from "@/firebase/admin";

export async function GET() {
  try {
    const interviews = await db.collection("interviews").limit(5).get();

    const interviewData = interviews.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    }));

    return Response.json(
      {
        success: true,
        interviews: interviewData,
        count: interviews.docs.length,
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
