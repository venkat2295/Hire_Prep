// Test script to check user ID consistency
// Run this after logging in to test the fix

async function testUserIDConsistency() {
  console.log("🔍 Testing User ID Consistency...");

  try {
    // Test 1: Check current user via interviews API
    console.log("📞 Testing /api/interviews...");
    const interviewsResponse = await fetch("/api/interviews");
    const interviewsData = await interviewsResponse.json();
    console.log("Interviews API result:", interviewsData);

    // Test 2: Check debug endpoint
    console.log("🔧 Testing /api/debug/end-to-end...");
    const debugResponse = await fetch("/api/debug/end-to-end");
    const debugData = await debugResponse.json();
    console.log("Debug API result:", debugData);

    // Test 3: Create a test interview
    console.log("🧪 Testing VAPI generation...");
    const generateResponse = await fetch("/api/vapi/generate", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "technical",
        role: "Test Engineer",
        level: "senior",
        techstack: "JavaScript,React",
        amount: "2",
      }),
    });
    const generateData = await generateResponse.json();
    console.log("VAPI generation result:", generateData);

    // Analysis
    if (interviewsData.success) {
      console.log(
        `✅ Found ${interviewsData.interviews.length} user interviews`
      );
      if (interviewsData.debug?.potentialMatches?.length > 0) {
        console.log(
          `🔍 Found ${interviewsData.debug.potentialMatches.length} potential matches`
        );
      }
    }

    if (debugData.success && debugData.summary) {
      console.log(
        `📊 Summary: ${debugData.summary.userOwnedInterviews}/${debugData.summary.totalInterviews} interviews owned by user`
      );
      console.log(
        `🎯 Test creation: ${
          debugData.summary.testCreationSuccess ? "SUCCESS" : "FAILED"
        }`
      );
    }

    if (generateData.success) {
      console.log(`🎉 VAPI generation successful: ${generateData.interviewId}`);

      // Wait a moment and check if the interview appears in user's list
      setTimeout(async () => {
        const checkResponse = await fetch("/api/interviews");
        const checkData = await checkResponse.json();
        const newInterview = checkData.interviews?.find(
          (i) => i.id === generateData.interviewId
        );
        console.log(
          `🔄 New interview in user list: ${newInterview ? "YES" : "NO"}`
        );
      }, 2000);
    }
  } catch (error) {
    console.error("❌ Test error:", error);
  }
}

// Run the test when this script is loaded
if (typeof window !== "undefined") {
  testUserIDConsistency();
}
