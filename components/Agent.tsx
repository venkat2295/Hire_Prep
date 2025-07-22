'use client';

import Image from 'next/image'
import { useRouter } from 'next/navigation';
import { useEffect, useState, useRef, useCallback } from 'react'
import Vapi from '@vapi-ai/web'
import { cn } from '@/lib/utils';

interface AgentProps {
  userName: string;
  userId: string;
  type: string;
}

const Agent = ({ userName, userId, type }: AgentProps) => {
  const router = useRouter();
  const [callStatus, setCallStatus] = useState<'INACTIVE' | 'CONNECTING' | 'ACTIVE' | 'FINISHED'>('INACTIVE');
  const [messages, setMessages] = useState<{ role: 'user' | 'system' | 'assistant'; content: string; }[]>([])
  const vapiRef = useRef<Vapi | null>(null);

  const handleInterviewFunction = useCallback(async (functionCall: { name: string; parameters: Record<string, unknown> }) => {
    console.log('Interview function called:', functionCall);
    console.log('Function parameters received:', functionCall.parameters);
    
    // Check if this is the interview generation function
    if (functionCall.name === 'generate_interview_questions') {
      try {
        console.log('Making API call to generate interview...');
        
        // Extract parameters from the function call with validation
        const params = functionCall.parameters;
        
        // Validate required parameters
        if (!params.role || !params.type || !params.level || !params.techstack || !params.amount) {
          console.warn('Missing required parameters, using fallback values');
          console.warn('Missing params:', {
            role: !params.role,
            type: !params.type, 
            level: !params.level,
            techstack: !params.techstack,
            amount: !params.amount
          });
        }
        
        const requestData = {
          type: (params.type as string) || 'mixed',
          role: (params.role as string) || 'Software Developer', 
          level: (params.level as string) || 'mid-level',
          techstack: (params.techstack as string) || 'React, Node.js, JavaScript',
          amount: (params.amount as number) || 5,
          userid: (params.userid as string) || userId
        };
        
        console.log('Sending request data:', requestData);
        
        const response = await fetch('/api/vapi/generate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(requestData)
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
  }, [userId]);

  // Process interview outcome after call ends
  const processInterviewOutcome = useCallback(async () => {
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
  }, [userId, router]);

  useEffect(() => {
    const vapi = new Vapi(process.env.NEXT_PUBLIC_VAPI_WEB_TOKEN!);
    vapiRef.current = vapi;
    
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
        console.log('Function call detected in message:', msg.functionCall); // Debug log
        handleInterviewFunction(msg.functionCall);
      } else if (msg.type === 'workflow-step') {
        console.log('Interview workflow step:', msg.step);
      }
    });
    
    // end event
    vapi.on('call-end', () => {
      setCallStatus('FINISHED');
      console.log('Interview call ended');
      processInterviewOutcome();
    });
    
    vapi.on('error', err => console.error('VAPI error', err))

    // start the assistant when component mounts
    const assistantId = process.env.NEXT_PUBLIC_VAPI_ASSISTANT_ID!;
    vapi.start(assistantId, {
      variableValues: { username: userName, userid: userId }
    });

    return () => { vapi.stop(); vapiRef.current = null; }
  }, [userName, userId, handleInterviewFunction, processInterviewOutcome]);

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
       await vapiRef.current!.start(assistantId, {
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
       const errorMessage = error instanceof Error ? error.message : 'Failed to start call';
       alert(`VAPI Error: ${errorMessage}. Please check the browser console for more details.`);
     }
  };

  const handleDisconnect = async () => {
    setCallStatus('FINISHED');

    vapiRef.current?.stop();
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
