// Quick test script to check VAPI credentials
console.log('VAPI Web Token:', process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN);
console.log('VAPI Workflow ID:', process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID);

// Test if the environment variables are loaded
if (!process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN) {
  console.error('❌ NEXT_PUBLIC_VAPI_WEB_TOKEN is not set');
} else {
  console.log('✅ NEXT_PUBLIC_VAPI_WEB_TOKEN is set');
}

if (!process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID) {
  console.error('❌ NEXT_PUBLIC_VAPI_WORKFLOW_ID is not set');
} else {
  console.log('✅ NEXT_PUBLIC_VAPI_WORKFLOW_ID is set');
}
