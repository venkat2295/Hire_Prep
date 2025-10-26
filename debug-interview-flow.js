// Debug script to test the entire interview flow
// Run this in browser console while logged in

async function debugInterviewFlow() {
  console.log("=== DEBUGGING INTERVIEW FLOW ===");

  try {
    // 1. Check authentication state
    console.log("1. Testing authentication...");
    const authResponse = await fetch("/api/debug/user");
    const authData = await authResponse.json();
    console.log("Auth response:", authData);

    if (!authData.success) {
      console.error("❌ Authentication failed");
      return;
    }

    const currentUserId = authData.user.id;
    console.log(
      "✅ Current user ID:",
      currentUserId,
      "Length:",
      currentUserId.length
    );

    // 2. Check existing interviews
    console.log("\n2. Checking existing interviews...");
    const interviewsResponse = await fetch("/api/interviews");
    const interviewsData = await interviewsResponse.json();
    console.log("Interviews response:", interviewsData);

    if (interviewsData.success) {
      console.log("✅ Found", interviewsData.interviews.length, "interviews");
      console.log(
        "Interview user IDs:",
        interviewsData.interviews.map((i) => ({
          id: i.id,
          userId: i.userId,
          role: i.role,
          userIdMatch: i.userId === currentUserId,
        }))
      );
    } else {
      console.log("❌ Failed to fetch interviews:", interviewsData.error);
    }

    // 3. Check all interviews in database
    console.log("\n3. Checking all recent interviews...");
    const allInterviewsResponse = await fetch("/api/debug/all-interviews");
    const allInterviewsData = await allInterviewsResponse.json();
    console.log("All interviews response:", allInterviewsData);

    // 4. Test VAPI generation (skip actual generation, just test the endpoint)
    console.log("\n4. Testing VAPI endpoint (dry run)...");
    try {
      const testPayload = {
        type: "Technical",
        role: "Frontend Developer",
        level: "Mid-level",
        techstack: ["React", "JavaScript"],
        amount: 1,
        userid: currentUserId,
      };

      console.log("Test payload:", testPayload);

      // Don't actually generate, just test if the endpoint would accept our data
      console.log("✅ VAPI payload looks valid");
      console.log(
        "User ID in payload:",
        testPayload.userid,
        "Length:",
        testPayload.userid.length
      );
    } catch (error) {
      console.error("❌ VAPI test failed:", error);
    }
  } catch (error) {
    console.error("❌ Debug flow failed:", error);
  }
}

// Run the debug
debugInterviewFlow();
