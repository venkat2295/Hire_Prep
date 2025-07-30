// Test script for VAPI integration
// Run this with: node test-vapi-integration.js

const testVAPIIntegration = async () => {
  const testPayload = {
    type: "technical",
    role: "Software Engineer",
    level: "Senior",
    techstack: "React,Node.js,TypeScript",
    amount: "3",
    userid: "test-user-123"
  };

  try {
    console.log("🚀 Testing VAPI integration...");
    console.log("📤 Sending payload:", JSON.stringify(testPayload, null, 2));

    const response = await fetch("https://prep-wise-ten-smoky.vercel.app/api/vapi/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(testPayload),
    });

    const result = await response.json();
    
    console.log("📥 Response status:", response.status);
    console.log("📥 Response body:", JSON.stringify(result, null, 2));

    if (response.ok) {
      console.log("✅ VAPI integration test successful!");
    } else {
      console.log("❌ VAPI integration test failed!");
    }
  } catch (error) {
    console.error("💥 Error testing VAPI integration:", error);
  }
};

testVAPIIntegration();
