import React from 'react'
import dayjs from 'dayjs'
import { getRandomInterviewCover } from '@/lib/utils';
import Image from 'next/image';
import { Button } from './ui/button';
import Link from 'next/link';  // Changed: Import Next.js Link instead of Lucide Link icon
import DisplayTechIcons from './DisplayTechIcons';

const InterviewCard = ({interviewId,userId,role,type,techstack,createdAt}:InterviewCardProps)=>{
    const feedback =null as Feedback|null;
    const normlizedType = /mix/gi.test(type)?'Mixed':type;
    const formattedDate = dayjs(feedback?.createdAt || createdAt||Date.now()).format('MMM D, YYYY');
  return (
    <div>
      <div className='card-border w-[360px] max-sm:w-full min-h-96'>
        <div className='card-interview'>
            <div>
                <div className='absolute top-0 right-0 w-fit px-4 py-2 rounded-bl-lg bg-light-600'>
                    <p className='badge-text'>{normlizedType}</p>
                </div>
                <Image src={getRandomInterviewCover()} alt="cover image" width={90} height={90} className='rounded-full object-fit size-[90px]' style={{ width: '90px', height: 'auto' }}/>
                <h3 className='mt-5 capitalize'>{role} Interview</h3>
                <div className='flex flex-row gap-5 mt-3'>
                  <div className='flex flex-row gap-2'>
                    <Image src='/calendar.svg' width={22} height={22} alt='calendar icon' style={{ width: '22px', height: 'auto' }}/>
                    <p>{formattedDate}</p>
                  </div>
                  <div className='flex flex-row gap-2 items-center'>
                   <Image src='/star.svg'alt="star" width={22} height={22} style={{ width: '22px', height: 'auto' }}/>
                   <p>{feedback?.totalScore||'---'}/100</p> 
                  </div>
                </div>
                <p className='line-clamp-2 mt-5'>
                  {feedback?.finalAssessment || "No feedback yet. Practice more to get better!"}
                </p>
            </div>
            <div className='flex flex-row justify-between'>
              <DisplayTechIcons techStack={techstack} />
              <Link href={
                feedback?`/interview/${interviewId}/feedback`:`/interview/${interviewId}`
              }>
                <Button className='btn-primary'>
                  {feedback ? "Check Feedback" : "View Interview"}
                </Button>
              </Link>
            </div>
        </div>
      </div>
    </div>
  )

}
export default InterviewCard
