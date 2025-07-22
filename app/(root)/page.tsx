import React from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { dummyInterviews } from '@/constants'
import InterviewCard from '@/components/InterviewCard'
import { Button } from '@/components/ui/button'
const page = () => {
  return (
    <>
    <section className='card-cta'>
      <div className='flex flex-col gap-6 max-w-lg'><h2>Get Interview-Ready with AI-Powered Practice & Feedback </h2><p className='text-lg'>Practice on eral interview questions & get instant feedback</p>
  <Link href="/interview" passHref>
    <Button className='btn-primary max-sm:w-full'>
      Start an Interview
    </Button>
  </Link>
        </div>
        <Image src="/robot.png" alt="Robot-dude" width={400} height={400} className="max-sm:hidden" style={{ width: '400px', height: 'auto' }}></Image>
        </section>
        <section className='flex flex-col gap-6 mt-8'>
          <h2>Your Interviews</h2>
          <div className='interview-section'>
            {dummyInterviews.map((interview) => (
              <InterviewCard key={interview.id} {...interview} />
            ))}
            {/* <p>You haven@apos;t taken any interviews yet</p> */}
          </div>
        </section>
        <section className='flex flex-col gap-6 mt-8'>
          <h2>Take an Interview</h2>
          <div className='interviews-section'>
            {dummyInterviews.map((interview) => (<InterviewCard key={interview.id} {...interview} />))}
          </div>
        </section>
    </>
  )
}

export default page
