'use client'

import { useEffect, useState } from 'react'
import InterviewCard from './InterviewCard'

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

const UserInterviews = () => {
  const [interviews, setInterviews] = useState<Interview[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchInterviews = async () => {
      try {
        const response = await fetch('/api/interviews')
        const data = await response.json()
        
        if (data.success) {
          setInterviews(data.interviews)
        } else {
          setError(data.error || 'Failed to fetch interviews')
        }
      } catch (err) {
        setError('Failed to fetch interviews')
        console.error('Error fetching interviews:', err)
      } finally {
        setLoading(false)
      }
    }

    fetchInterviews()
  }, [])

  if (loading) {
    return (
      <div className="flex justify-center items-center py-8">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-8">
        <p className="text-red-600">Error: {error}</p>
      </div>
    )
  }

  if (interviews.length === 0) {
    return (
      <div className="text-center py-8">
        <p className="text-gray-600">You haven&apos;t created any interviews yet. Start by generating your first interview!</p>
      </div>
    )
  }

  return (
    <div className="interview-section">
      {interviews.map((interview) => (
        <InterviewCard 
          key={interview.id}
          interviewId={interview.id}
          role={interview.role}
          type={interview.type}
          techstack={interview.techstack}
          createdAt={interview.createdAt}
        />
      ))}
    </div>
  )
}

export default UserInterviews
