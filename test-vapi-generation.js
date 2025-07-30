// Test the VAPI generation directly
// Run this in the browser console while logged in

async function testVAPIGeneration() {
  console.log("=== TESTING VAPI GENERATION ===");
  
  try {
    // 1. Check authentication first
    console.log("1. Checking authentication...");
    const authResponse = await fetch('/api/debug/user');
    const authData = await authResponse.json();
    
    if (!authData.success) {
      console.error("❌ Not authenticated");
      return;
    }
    
    const currentUserId = authData.user.id;
    console.log("✅ Authenticated as:", currentUserId);
    
    // 2. Test VAPI generation with small payload
    console.log("\n2. Testing VAPI generation...");
    const testPayload = {
      type: "Technical",
      role: "Frontend Developer",
      level: "Mid-level", 
      techstack: ["React"],
      amount: 1,
      userid: currentUserId
    };
    
    console.log("Sending payload:", testPayload);
    
    const response = await fetch('/api/vapi/generate', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testPayload)
    });
    
    const result = await response.json();
    console.log("VAPI response:", result);
    
    if (result.success) {
      console.log("✅ Interview generated successfully!");
      console.log("Interview ID:", result.interviewId);
      
      // 3. Immediately check if the interview appears in our list
      console.log("\n3. Checking if interview appears in list...");
      await new Promise(resolve => setTimeout(resolve, 2000)); // Wait 2 seconds
      
      const interviewsResponse = await fetch('/api/interviews');
      const interviewsData = await interviewsResponse.json();
      
      if (interviewsData.success) {
        const newInterview = interviewsData.interviews.find(i => i.id === result.interviewId);
        if (newInterview) {
          console.log("✅ New interview found in list!");
          console.log("Interview details:", newInterview);
        } else {
          console.log("❌ New interview NOT found in list");
          console.log("Available interviews:", interviewsData.interviews.map(i => ({
            id: i.id,
            userId: i.userId,
            role: i.role
          })));
        }
      } else {
        console.log("❌ Failed to fetch interviews:", interviewsData.error);
      }
    } else {
      console.log("❌ VAPI generation failed:", result.error);
    }
    
  } catch (error) {
    console.error("❌ Test failed:", error);
  }
}

// Run the test
testVAPIGeneration();
