'use client';

import Image from 'next/image'
import React, { useState } from 'react'

enum CallStatus {
  INACTIVE = 'INACTIVE',
  CONNECTING = 'CONNECTING',
  ACTIVE = 'ACTIVE',
  FINISHED = 'FINISHED'
}

const Agent = ({ userName, userId, type }: AgentProps) => {
  const [callStatus, setCallStatus] = useState<CallStatus>(CallStatus.INACTIVE);
  const isSpeaking = callStatus === CallStatus.ACTIVE;
  const isInterview = type === 'interview';
  
  const messages = [
    'Whats your name?',
    'My name is Venkat, nice to meet you!'
  ];
  const lastMessage = messages[messages.length - 1];

  const handleCallAction = () => {
    if (callStatus === CallStatus.INACTIVE || callStatus === CallStatus.FINISHED) {
      setCallStatus(CallStatus.CONNECTING);
      setTimeout(() => {
        setCallStatus(CallStatus.ACTIVE);
      }, 2000);
    } else if (callStatus === CallStatus.ACTIVE) {
      setCallStatus(CallStatus.FINISHED);
    }
  };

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
            />
            <h3>{userName || 'User'}</h3>
           
          </div>
        </div>
      </div>
      
      {messages.length > 0 && (
        <div className='transcript-border'>
          <div className='transcript'>
            <p key={lastMessage}>{lastMessage}</p>
          </div>
        </div>
      )}
      
      <div className='w-full flex justify-center'>
        {callStatus === CallStatus.ACTIVE ? (
          <button 
            className='btn-disconnect'
            onClick={handleCallAction}
          >
            END CALL
          </button>
        ) : (
          <button 
            className='btn-call relative'
            onClick={handleCallAction}
            disabled={callStatus === CallStatus.CONNECTING}
          >
            {callStatus === CallStatus.CONNECTING && (
              <span className="absolute inset-0 animate-ping rounded-full bg-success-100 opacity-75"></span>
            )}
            <span className="relative z-10">
              {callStatus === CallStatus.CONNECTING ? 'CONNECTING...' : 
               callStatus === CallStatus.FINISHED ? 'CALL AGAIN' : 'START CALL'}
            </span>
          </button>
        )}
      </div>
    </div>
  )
}


export default Agent
