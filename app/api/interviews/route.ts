import { db } from '@/firebase/admin'
import { getCurrentUser } from '@/lib/actions/auth.action'

export async function GET() {
  try {
    const user = await getCurrentUser()
    
    if (!user) {
      return Response.json({ 
        success: false, 
        error: 'Unauthorized' 
      }, { status: 401 })
    }

    // Fetch interviews for the current user
    const interviewsSnapshot = await db
      .collection('interviews')
      .where('userId', '==', user.id)
      .orderBy('createdAt', 'desc')
      .get()

    const interviews = interviewsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }))

    return Response.json({ 
      success: true, 
      interviews 
    }, { status: 200 })

  } catch (error) {
    console.error('Error fetching interviews:', error)
    return Response.json({ 
      success: false, 
      error: error instanceof Error ? error.message : 'Unknown error' 
    }, { status: 500 })
  }
}
