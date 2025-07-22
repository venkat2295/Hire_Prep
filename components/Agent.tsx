'use client';

import Image from 'next/image'
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react'
import Vapi from '@vapi-ai/web'
import { cn } from '@/lib/utils';

interface AgentProps {
  userName: string;
  userId: string;
  type: string;
}

const Agent = ({ userName, userId, type }: AgentProps) => {
  const router = useRouter();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [callStatus, setCallStatus] = useState<'INACTIVE' | 'CONNECTING' | 'ACTIVE' | 'FINISHED'>('INACTIVE');
  const [messages, setMessages] = useState<{ role: 'user' | 'system' | 'assistant'; content: string; }[]>([])

  useEffect(() => {
    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN!)
    
    // start event
    vapi.on('call-start', () => {
      setCallStatus('ACTIVE');
      console.log('AI Interview call started');
    });
    
    // handle transcripts & backchanneling if needed
    vapi.on('message', msg => {
      console.log('VAPI Message received:', msg); // Debug log
      
      if (msg.type === 'transcript' && msg.transcriptType === 'final') {
        const newMessage = { role: msg.role, content: msg.transcript }
        setMessages(prev => [...prev, newMessage]);
        console.log(`${msg.role}: ${msg.transcript}`);
      } else if (msg.type === 'function-call') {
        console.log('Function call detected:', msg.functionCall); // Debug log
        handleInterviewFunction(msg.functionCall);
      } else if (msg.type === 'workflow-step') {
        console.log('Interview workflow step:', msg.step);
      }
    });
    
    // handle function calls
    vapi.on('function-call', async ({ name, parameters }) => {
      if (name === 'generate_interview_questions') {
        try {
          const res = await fetch('/api/vapi/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
              role: parameters.role, 
              type: parameters.type, 
              level: parameters.level, 
              techstack: parameters.techstack, 
              amount: parameters.amount, 
              userid: userId 
            })
          })
          const result = await res.json()
          
          if (result.success) {
            console.log('Interview generated successfully!');
            // Return success to VAPI so the assistant knows it worked
            return { success: true, message: 'Interview questions generated and saved successfully!' };
          } else {
            console.error('Failed to generate interview:', result.error);
            return { success: false, message: 'Failed to generate interview questions. Please try again.' };
          }
          
        } catch (error) {
          console.error('Error calling interview generation API:', error);
          return { success: false, message: 'An error occurred while generating your interview questions.' };
        }
      }
    })
    
    // end event
    vapi.on('call-end', () => {
      setCallStatus('FINISHED');
      console.log('Interview call ended');
      processInterviewOutcome();
    });
    
    vapi.on('error', err => console.error('VAPI error', err))

    // start the assistant when component mounts
    vapi.startAssistant(process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!, {
      variableValues: { username: userName, userid: userId }
    })

    return () => { vapi.stop() }
  }, [router, type, userId]);

  const handleInterviewFunction = async (functionCall: { name: string; parameters: Record<string, unknown> }) => {
    console.log('Interview function called:', functionCall);
    
    // Check if this is the interview generation function
    if (functionCall.name === 'generate_interview_questions') {
      try {
        console.log('Making API call to generate interview...');
        
        const response = await fetch('/api/vapi/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            type: functionCall.parameters.type || 'mixed',
            role: functionCall.parameters.role || 'Software Developer',
            level: functionCall.parameters.level || 'mid-level',
            techstack: functionCall.parameters.techstack || 'React, Node.js, JavaScript',
            amount: functionCall.parameters.amount || 5,
            userid: functionCall.parameters.userid || userId
          })
        });
        
        const result = await response.json();
        
        if (result.success) {
          console.log('Interview generated successfully!');
          // Return success to VAPI so the assistant knows it worked
          return { success: true, message: 'Interview questions generated and saved successfully!' };
        } else {
          console.error('Failed to generate interview:', result.error);
          return { success: false, message: 'Failed to generate interview questions. Please try again.' };
        }
        
      } catch (error) {
        console.error('Error calling interview generation API:', error);
        return { success: false, message: 'An error occurred while generating your interview questions.' };
      }
    }
    
    // Handle other function calls if needed
    return { success: false, message: 'Unknown function called.' };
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

  const handleCall = async () => {
     setCallStatus('CONNECTING');
     
     // Validate required environment variables
     const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID;
     const webToken = process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN;
     
     if (!webToken) {
       alert('VAPI Error: Web token not found. Please check your environment variables.');
       setCallStatus('INACTIVE');
       return;
     }
     
     if (!assistantId) {
       alert('VAPI Error: Assistant ID not found. Please check your environment variables.');
       setCallStatus('INACTIVE');
       return;
     }
     
     try {
       console.log('Starting VAPI call with:', {
         assistantId,
         webToken: webToken ? 'Present' : 'Missing',
         variableValues: {
           username: userName,
           userid: userId,
           userType: type,
         }
       });
       
       // Use assistant (which will call functions to generate and save interviews)
       console.log('Using assistant configuration...');
       await vapi.start(assistantId, {
         variableValues: {
           username: userName,
           userid: userId,
           userType: type,
         }
       });
       
     } catch (error: unknown) {
       console.error('VAPI start error details:', error);
       setCallStatus('INACTIVE');
       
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
           alert('VAPI Error: Assistant not found or not properly configured. Make sure your assistant exists and is active.');
         } else if (vapiError.context?.hasAssistant === false) {
           alert('VAPI Error: Assistant not found. Please check your assistant ID in the environment variables.');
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
    setCallStatus('FINISHED');

    vapi.stop();
  }

  const latestMessage = messages[messages.length - 1]?.content;
  const isCallInactiveOrFinished = callStatus === 'INACTIVE' || callStatus === 'FINISHED';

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
