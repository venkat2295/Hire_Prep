import React from 'react'
import { getCurrentUser } from '@/lib/actions/auth.action'
import { db } from '@/firebase/admin'
import { notFound } from 'next/navigation'
import { Button } from '@/components/ui/button'
import Link from 'next/link'
import DisplayTechIcons from '@/components/DisplayTechIcons'

interface InterviewPageProps {
  params: {
    id: string
  }
}

interface Interview {
  id: string
  role: string
  type: string
  level: string
  techstack: string[]
  questions: string[]
  userId: string
  finalized: boolean
  coverImage: string
  createdAt: string
}

async function getInterviewById(id: string): Promise<Interview | null> {
  try {
    const doc = await db.collection('interviews').doc(id).get()
    
    if (!doc.exists) {
      return null
    }
    
    return {
      id: doc.id,
      ...doc.data()
    } as Interview
  } catch (error) {
    console.error('Error fetching interview:', error)
    return null
  }
}

const InterviewPage = async ({ params }: InterviewPageProps) => {
  const user = await getCurrentUser()
  const interview = await getInterviewById(params.id)
  
  if (!interview) {
    notFound()
  }
  
  // Check if user owns this interview
  if (interview.userId !== user?.id) {
    notFound()
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="mb-6">
        <Link href="/">
          <Button variant="outline" className="mb-4">
            ← Back to Dashboard
          </Button>
        </Link>
        
        <h1 className="text-3xl font-bold mb-2">Interview Questions</h1>
        <div className="flex items-center gap-4 text-gray-600 mb-4">
          <span className="font-medium">{interview.role}</span>
          <span>•</span>
          <span className="capitalize">{interview.level}</span>
          <span>•</span>
          <span className="capitalize">{interview.type}</span>
        </div>
        
        <DisplayTechIcons techStack={interview.techstack} />
      </div>

      <div className="bg-white rounded-lg shadow-md p-6">
        <h2 className="text-xl font-semibold mb-4">
          {interview.questions?.length || 0} Questions Generated
        </h2>
        
        {interview.questions && interview.questions.length > 0 ? (
          <div className="space-y-4">
            {interview.questions.map((question: string, index: number) => (
              <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                <div className="text-sm text-gray-500 mb-1">
                  Question {index + 1}
                </div>
                <p className="text-gray-800">{question}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-gray-500">No questions available for this interview.</p>
        )}
        
        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-sm text-gray-500">
            Created on {new Date(interview.createdAt).toLocaleDateString()}
          </p>
        </div>
      </div>
    </div>
  )
}

export default InterviewPage
