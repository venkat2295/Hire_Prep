import { generateText } from "ai";
import { google } from "@ai-sdk/google";

import { db } from "@/firebase/admin";
import { getRandomInterviewCover } from "@/lib/utils";
import { getCurrentUser } from "@/lib/actions/auth.action";

export async function POST(request: Request) {
  try {
    const { type, role, level, techstack, amount, userid } =
      await request.json();

    // Try to get authenticated user first, fall back to userid parameter for VAPI
    let currentUserId: string;
    const user = await getCurrentUser();

    console.log("=== VAPI AUTHENTICATION DEBUG ===");
    console.log("Session user:", JSON.stringify(user, null, 2));
    console.log(
      "Provided userid parameter:",
      JSON.stringify({ userid, type: typeof userid, length: userid?.length })
    );

    if (user) {
      // User is authenticated via session cookie (web requests)
      currentUserId = user.id.trim(); // Normalize whitespace
      console.log(
        "Using session user ID:",
        JSON.stringify({ id: currentUserId, length: currentUserId.length })
      );
    } else if (userid) {
      // Fall back to userid parameter (for VAPI integration)
      currentUserId = String(userid).trim(); // Normalize to string and trim whitespace
      console.log(
        "Using parameter user ID:",
        JSON.stringify({ id: currentUserId, length: currentUserId.length })
      );

      // Validate that userid looks like a Firebase UID (alphanumeric, 20+ chars)
      if (!/^[a-zA-Z0-9]{20,}$/.test(currentUserId)) {
        console.log(
          "WARNING: userid format doesn't match Firebase UID pattern:",
          currentUserId
        );
        // Don't fail here, just log the warning
      }
    } else {
      console.log("No authentication found");
      return Response.json(
        {
          success: false,
          error: "Unauthorized - Please sign in or provide valid user ID",
        },
        { status: 401 }
      );
    }

    console.log(
      "Final user ID to be used:",
      JSON.stringify({
        userId: currentUserId,
        length: currentUserId.length,
        charCodes: Array.from(currentUserId).map((c) => c.charCodeAt(0)),
      })
    );

    // Validate user ID format more strictly
    if (!currentUserId || currentUserId.length < 20) {
      console.log("ERROR: User ID is too short or empty:", currentUserId);
      return Response.json(
        {
          success: false,
          error: "Invalid user ID format",
        },
        { status: 400 }
      );
    }

    try {
      const { text: questions } = await generateText({
        model: google("gemini-2.0-flash-001"),
        prompt: `Prepare ${amount} questions for a job interview.
        The job role is ${role}.
        The job experience level is ${level}.
        The tech stack used in the job is: ${techstack}.
        The focus between behavioural and technical questions should lean towards: ${type}.
        
        IMPORTANT: Return ONLY a valid JSON array of questions, nothing else.
        The questions should be clear, professional, and suitable for voice reading.
        Do not use special characters like /, *, #, or formatting symbols.
        
        Format example:
        ["What is your experience with React?", "How do you handle asynchronous operations?", "Describe a challenging project you worked on"]
        
        Return exactly ${amount} questions in this JSON array format.
    `,
      });

      console.log("Generated questions text:", questions);

      // Clean the response to ensure it's valid JSON
      let cleanedQuestions = questions.trim();

      // Remove any markdown code blocks
      cleanedQuestions = cleanedQuestions
        .replace(/```json\n?/g, "")
        .replace(/```\n?/g, "");

      // Find the JSON array in the response
      const jsonMatch = cleanedQuestions.match(/\[[\s\S]*\]/);
      if (!jsonMatch) {
        throw new Error("No valid JSON array found in the response");
      }

      const parsedQuestions = JSON.parse(jsonMatch[0]);

      // Validate that we have an array of strings
      if (!Array.isArray(parsedQuestions) || parsedQuestions.length === 0) {
        throw new Error("Invalid questions format");
      }

      // Ensure all questions are strings and clean them
      const validQuestions = parsedQuestions
        .filter((q) => typeof q === "string" && q.trim().length > 0)
        .map((q) => q.trim())
        .slice(0, parseInt(amount)); // Ensure we don't exceed requested amount

      if (validQuestions.length === 0) {
        throw new Error("No valid questions generated");
      }

      const interview = {
        role: role,
        type: type,
        level: level,
        techstack: techstack.split(",").map((tech: string) => tech.trim()),
        questions: validQuestions,
        userId: currentUserId,
        finalized: true,
        coverImage: getRandomInterviewCover(),
        createdAt: new Date().toISOString(),
      };

      console.log("Saving interview:", interview);
      console.log("Interview userId being saved:", interview.userId);
      console.log(
        "User ID character analysis:",
        JSON.stringify({
          userId: interview.userId,
          length: interview.userId.length,
          charCodes: Array.from(interview.userId).map((c) => c.charCodeAt(0)),
          trimmed: interview.userId.trim(),
          normalizedLength: interview.userId.trim().length,
        })
      );

      const docRef = await db.collection("interviews").add(interview);
      console.log("Interview saved with ID:", docRef.id);

      // Immediately try to retrieve the interview to verify it was saved correctly
      const savedInterview = await docRef.get();
      const savedData = savedInterview.data();
      console.log(
        "Verification - Retrieved interview userId:",
        savedData?.userId
      );
      console.log(
        "User ID match verification:",
        savedData?.userId === currentUserId
      );

      return Response.json(
        {
          success: true,
          interviewId: docRef.id,
          questionsGenerated: validQuestions.length,
        },
        { status: 200 }
      );
    } catch (error) {
      console.error("Error:", error);
      return Response.json(
        {
          success: false,
          error: error instanceof Error ? error.message : "Unknown error",
        },
        { status: 500 }
      );
    }
  } catch (error) {
    console.error("Authentication or request parsing error:", error);
    return Response.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Authentication failed",
      },
      { status: 500 }
    );
  }
}

export async function GET() {
  return Response.json({ success: true, data: "Thank you!" }, { status: 200 });
}
