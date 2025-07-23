'use client';

import Image from 'next/image'
import { useEffect, useState, useRef, useCallback } from 'react'
import Vapi from '@vapi-ai/web'
import { cn } from '@/lib/utils';

interface AgentProps {
  userName: string;
  userId: string;
  type: string;
}

const Agent = ({ userName, userId, type }: AgentProps) => {
  const [callStatus, setCallStatus] = useState<'INACTIVE' | 'CONNECTING' | 'ACTIVE' | 'FINISHED'>('INACTIVE');
  const [messages, setMessages] = useState<{ role: 'user' | 'system' | 'assistant'; content: string; }[]>([])
  const vapiRef = useRef<Vapi | null>(null);

  // Validate Firebase UID format (should be 28 characters long)
  const isValidFirebaseUID = (uid: string | undefined): boolean => {
    if (!uid) return false;
    // Firebase UIDs are typically 28 characters long and alphanumeric
    return uid.length >= 20 && /^[a-zA-Z0-9]+$/.test(uid);
  };

  console.log('=== AGENT COMPONENT DEBUG ===');
  console.log('Received userId:', userId);
  console.log('Received userName:', userName);
  console.log('Is valid Firebase UID:', isValidFirebaseUID(userId));
  console.log('================================');

  const handleInterviewFunction = useCallback(async (functionCall: { name: string; parameters: Record<string, unknown> }) => {
    console.log('=== FUNCTION CALL DEBUG ===');
    console.log('Interview function called:', functionCall);
    console.log('Function parameters received:', functionCall.parameters);
    console.log('Component userId prop:', userId);
    console.log('Component userName prop:', userName);
    console.log('==============================');
    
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
        
        // Force use component userId if VAPI doesn't provide userid or provides "user"
        const finalUserId = (params.userid && params.userid !== 'user' && typeof params.userid === 'string' && params.userid.length > 10) 
          ? params.userid as string 
          : userId;
        
        // Additional validation - reject if we still don't have a valid user ID
        if (!finalUserId || finalUserId === 'user' || !isValidFirebaseUID(finalUserId)) {
          console.error('CRITICAL: Invalid final user ID:', finalUserId);
          return { 
            success: false, 
            message: 'Authentication error. Please refresh the page and try again.' 
          };
        }
        
        const requestData = {
          type: (params.type as string) || 'mixed',
          role: (params.role as string) || 'Software Developer', 
          level: (params.level as string) || 'mid-level',
          techstack: (params.techstack as string) || 'React, Node.js, JavaScript',
          amount: (params.amount as number) || 5,
          userid: finalUserId  // This should now always be a valid Firebase UID
        };
        
        console.log('=== USERID DEBUG ===');
        console.log('VAPI provided userid:', params.userid);
        console.log('Component userId prop:', userId);
        console.log('Final userid being used:', finalUserId);
        console.log('Full request data:', requestData);
        console.log('====================');
        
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
          console.log('Interview ID:', result.interviewId);
          // Return success to VAPI so the assistant knows it worked
          return { 
            success: true, 
            message: 'Interview questions generated and saved successfully!',
            interviewId: result.interviewId
          };
        } else {
          console.error('Failed to generate interview:', result.error);
          return { success: false, message: 'Failed to generate interview questions. Please try again.' };
        }
        
      } catch (error) {
        console.error('Error calling interview generation API:', error);
        return { success: false, message: 'An error occurred while generating your interview questions.' };
      }
    }
    
    return { success: false, message: 'Unknown function called' };
  }, [userId, userName]);

  // Process interview outcome after call ends
  const processInterviewOutcome = useCallback(async () => {
    console.log('Processing interview outcome...');
    
    console.log('Interview call completed successfully');
    
    // Don't redirect immediately - let user see the success message
    // They can manually navigate back if needed
    console.log('Interview generation session completed');
  }, []);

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
      
      // Log all message types for debugging
      if (msg.type !== 'transcript') {
        console.log('Non-transcript message type:', msg.type, msg);
      }
    });
    
    // end event
    vapi.on('call-end', () => {
      setCallStatus('FINISHED');
      console.log('Interview call ended');
      processInterviewOutcome();
    });
    
    vapi.on('error', err => console.error('VAPI error', err))

    // Don't automatically start the assistant - wait for user to click the button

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
       
       console.log('=== CRITICAL DEBUG ===');
       console.log('About to pass userid to VAPI:', userId);
       console.log('UserID type:', typeof userId);
       console.log('UserID length:', userId?.length);
       console.log('Is valid UID check:', isValidFirebaseUID(userId));
       console.log('======================');
       
       // Use assistant (which will call functions to generate and save interviews)
       console.log('Using assistant configuration...');
       await vapiRef.current!.start(assistantId, {
         variableValues: {
           username: userName || 'User',
           userid: userId, // Make sure this is the actual Firebase UID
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

  // Check for valid Firebase UID before rendering
  if (!isValidFirebaseUID(userId)) {
    return (
      <div className="p-4 bg-red-100 border border-red-400 rounded">
        <h4 className="text-red-800 font-semibold">Authentication Error</h4>
        <p className="text-red-700">
          Invalid user ID: &quot;{userId}&quot;. Please log out and log back in.
        </p>
      </div>
    );
  }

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
