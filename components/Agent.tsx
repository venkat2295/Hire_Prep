'use client';

import Image from 'next/image'
import { useRouter } from 'next/navigation';
import React, { useEffect, useState } from 'react'
import { vapi, Message } from '@/lib/vapi.sdk';
import { cn } from '@/lib/utils';
enum CallStatus {
  INACTIVE = 'INACTIVE',
  CONNECTING = 'CONNECTING',
  ACTIVE = 'ACTIVE',
  FINISHED = 'FINISHED'
}
interface SavedMessage{
  role: 'user' | 'system' | 'assistant';
  content: string;
}

interface AgentProps {
  userName: string;
  userId: string;
  type: string;
}

interface VapiError {
  context?: {
    hasWorkflow?: boolean;
    hasAssistant?: boolean;
    hasSquad?: boolean;
    isMobile?: boolean;
  };
  type?: string;
  stage?: string;
}

const Agent = ({ userName, userId, type }: AgentProps) => {
  const router = useRouter();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const [messages, setMessages] = useState<SavedMessage[]>([])

  useEffect(() => {
    // Handle interview-specific function calls
    const handleInterviewFunction = async (functionCall: { name: string; parameters: Record<string, unknown> }) => {
      console.log('Interview function called:', functionCall);
      
      // Check if this is the interview generation function
      if (functionCall.name === 'generate_interview' || functionCall.name === 'generateInterview') {
        try {
          console.log('Making API call to generate interview...');
          
          const response = await fetch('/api/vapi/generate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              type: functionCall.parameters.type || type,
              role: functionCall.parameters.role || 'Software Developer',
              level: functionCall.parameters.level || 'Mid-level',
              techstack: functionCall.parameters.techstack || 'React, Node.js, JavaScript',
              amount: functionCall.parameters.amount || 5,
              userid: userId
            })
          });
          
          const result = await response.json();
          
          if (result.success) {
            console.log('Interview generated successfully!');
            // Optionally show a success message to the user
          } else {
            console.error('Failed to generate interview:', result.error);
          }
          
        } catch (error) {
          console.error('Error calling interview generation API:', error);
        }
      }
      
      // Add other function handling here as needed
    };

    // Process interview outcome after call ends
    const processInterviewOutcome = async () => {
      console.log('Processing interview outcome...');
      
      // Test API call to make sure it works
      try {
        console.log('Testing API endpoint...');
        const testResponse = await fetch('/api/vapi/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: 'technical',
            role: 'Software Developer',
            level: 'mid-level',
            techstack: 'React, Node.js, JavaScript',
            amount: 3,
            userid: userId
          })
        });
        
        const testResult = await testResponse.json();
        console.log('API test result:', testResult);
        
      } catch (error) {
        console.error('API test failed:', error);
      }
      
      // Add your post-interview logic here
      // For example: save interview data, redirect to results, etc.
      
      // Optional: Add a small delay before redirecting
      setTimeout(() => {
        router.push('/');
      }, 2000);
    };

    const onCallStart = () => {
      setCallStatus(CallStatus.ACTIVE);
      console.log('AI Interview call started');
    };
    
    const onCallEnd = () => {
      setCallStatus(CallStatus.FINISHED);
      console.log('Interview call ended');
      processInterviewOutcome();
    };
    
    const onMessage = (message: Message) => {
      console.log('VAPI Message received:', message); // Debug log
      
      if (message.type === 'transcript' && message.transcriptType === 'final') {
        const newMessage: SavedMessage = { role: message.role, content: message.transcript }
        setMessages(prev => [...prev, newMessage]);
        console.log(`${message.role}: ${message.transcript}`);
      } else if (message.type === 'function-call') {
        console.log('Function call detected:', message.functionCall); // Debug log
        handleInterviewFunction(message.functionCall);
      } else if (message.type === 'workflow-step') {
        console.log('Interview workflow step:', message.step);
      }
    };
    
    const onSpeechStart = () => setIsSpeaking(true);
    const onSpeechEnd = () => setIsSpeaking(false);
    const onError = (error: Error) => {
      console.error('Interview workflow error:', error);
    };

    vapi.on('call-start', onCallStart);
    vapi.on('call-end', onCallEnd);
    vapi.on('message', onMessage);
    vapi.on('speech-start', onSpeechStart);
    vapi.on('speech-end', onSpeechEnd);
    vapi.on('error', onError);

    return () => {
      vapi.off('call-start', onCallStart);
      vapi.off('call-end', onCallEnd);
      vapi.off('message', onMessage);
      vapi.off('speech-start', onSpeechStart);
      vapi.off('speech-end', onSpeechEnd);
      vapi.off('error', onError);
    }
  }, [router, type, userId]);

  const handleCall = async () => {
     setCallStatus(CallStatus.CONNECTING);
     
     // Validate required environment variables
     const workflowId = process.env.NEXT_PUBLIC_VAPI_WORKFLOW_ID;
     const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
     const webToken = process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN;
     
     if (!webToken) {
       alert('VAPI Error: Web token not found. Please check your environment variables.');
       setCallStatus(CallStatus.INACTIVE);
       return;
     }
     
     try {
       console.log('Starting VAPI call with:', {
         workflowId,
         assistantId,
         webToken: webToken ? 'Present' : 'Missing',
         variableValues: {
           username: userName,
           userid: userId,
         }
       });
       
       // Primary: Use workflow (which should have the assistant integrated)
       if (workflowId) {
         console.log('Using workflow configuration...');
         await vapi.start(workflowId, {
           variableValues: {
             username: userName,
             userid: userId, // Changed from userId to userid to match workflow
             userType: type,
           }
         });
       }
       // Fallback: Try assistant first to isolate the issue
       else if (assistantId) {
         console.log('TESTING: Using assistant configuration first...');
         await vapi.start(assistantId, {
           variableValues: {
             username: userName,
             userid: userId, // Changed from userId to userid to match workflow
             userType: type,
           }
         });
       }
       // Last resort: Inline configuration
       else {
         console.log('Using inline configuration...');
         await vapi.start({
           model: {
             provider: "openai",
             model: "gpt-3.5-turbo",
             messages: [{
               role: "system",
               content: `You are an AI interviewer. The candidate's name is ${userName}. Conduct a professional job interview.`
             }]
           },
           voice: {
             provider: "11labs",
             voiceId: "21m00Tcm4TlvDq8ikWAM"
           }
         });
       }
     } catch (error: unknown) {
       console.error('VAPI start error details:', error);
       setCallStatus(CallStatus.INACTIVE);
       
       // Enhanced error logging
       if (error && typeof error === 'object') {
         console.log('Full error object:', error);
         console.log('Error keys:', Object.keys(error));
         
         // Check for common VAPI error patterns
         if ('response' in error) {
           console.log('Response error:', error.response);
         }
         if ('message' in error) {
           console.log('Error message:', error.message);
         }
       }
       
       // Parse VAPI-specific error messages
       if (error && typeof error === 'object' && 'context' in error) {
         const vapiError = error as VapiError;
         if (vapiError.context?.hasWorkflow === false) {
           alert('VAPI Error: Workflow not found or not properly configured. Make sure your workflow is published and has an assistant linked to it.');
         } else if (vapiError.context?.hasAssistant === false) {
           alert('VAPI Error: Assistant not found in the workflow. Please link your assistant to the workflow in VAPI dashboard.');
         } else {
           alert('VAPI Error: Failed to start call. Please check your VAPI configuration.');
         }
       } else {
         const errorMessage = error instanceof Error ? error.message : 'Failed to start call';
         alert(`VAPI Error: ${errorMessage}. Please check the browser console for more details.`);
       }
     }
  };

  const handleDisconnect = async () => {
    setCallStatus(CallStatus.FINISHED);

    vapi.stop();
  }

  const latestMessage = messages[messages.length - 1]?.content;
  const isCallInactiveOrFinished = callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED;

  const isInterview = type === 'interview';

  return (
    <div className='flex flex-col items-center gap-6'>
      <div className='call-view'>
        <div className='card-interviewer'>
          <div className='avatar'>
            <Image
              src="/ai-avatar.png"
              alt="AI Interviewer"
              width={65}
              height={54}
              className='object-cover'
              style={{ width: '65px', height: 'auto' }}
            />
            {isSpeaking && <span className='animate-speak' />}
          </div>
          <h3>{isInterview ? 'AI Interviewer' : 'AI Assistant'}</h3>
        </div>
        
        <div className='card-border'>
          <div className='card-content'>
            <Image 
              src="/user-avatar.png"
              alt="User Avatar"
              width={100}
              height={100}
              className='rounded-full object-cover'
              style={{ width: '100px', height: 'auto' }}
            />
            <h3>{userName || 'User'}</h3>
           
          </div>
        </div>
      </div>
      
      {messages.length > 0 && (
        <div className='transcript-border'>
          <div className='transcript'>
            <p key={latestMessage}>{latestMessage}</p>
          </div>
        </div>
      )}
      
      <div className='w-full flex justify-center'>
       {callStatus !== 'ACTIVE' ? (
        <button className='btn-call relative' onClick={handleCall}>
              <span className={cn('absolute inset-0 animate-ping rounded-full bg-success-100 opacity-75', callStatus !== 'CONNECTING' && 'hidden')} />
              <span >
              {isCallInactiveOrFinished ? 'START CALL' : 'CONNECTING...'}
            </span>
          </button>
        ) : (
          <button className='btn-disconnect' onClick={handleDisconnect}>
            End
          </button>
       )}
      </div>
    </div>
  )
}

export default Agent;
