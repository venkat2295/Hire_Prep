import { db } from '@/firebase/admin'
import { getCurrentUser } from '@/lib/actions/auth.action'

interface InterviewData {
  id: string;
  userId?: string;
  role?: string;
  type?: string;
  level?: string;
  techstack?: string[];
  questions?: string[];
  finalized?: boolean;
  coverImage?: string;
  createdAt?: string;
  docExists?: boolean;
  docCreateTime?: unknown;
  docUpdateTime?: unknown;
  [key: string]: unknown;
}

export async function GET() {
  try {
    console.log("=== COMPREHENSIVE INTERVIEW DEBUG ===");
    
    // 1. Get current user
    const user = await getCurrentUser();
    console.log("Current user:", JSON.stringify(user, null, 2));
    
    if (!user) {
      return Response.json({ 
        success: false, 
        error: 'No authenticated user',
        debug: { step: 'authentication', details: 'No user session found' }
      }, { status: 401 });
    }
    
    const currentUserId = user.id;
    
    // 2. Get all interviews from database (last 50)
    const allInterviewsSnapshot = await db
      .collection('interviews')
      .orderBy('createdAt', 'desc')
      .limit(50)
      .get();
      
    const allInterviews: InterviewData[] = allInterviewsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      docExists: doc.exists,
      docCreateTime: doc.createTime,
      docUpdateTime: doc.updateTime
    }));
    
    console.log(`Found ${allInterviews.length} total interviews in database`);
    
    // 3. Analyze user ID patterns
    const userIdAnalysis = allInterviews.map(interview => ({
      id: interview.id,
      userId: interview.userId || 'undefined',
      role: interview.role || 'Unknown',
      createdAt: interview.createdAt || 'Unknown',
      userIdLength: interview.userId?.length || 0,
      userIdType: typeof interview.userId,
      isCurrentUser: interview.userId === currentUserId,
      exactMatch: interview.userId === currentUserId,
      trimmedMatch: interview.userId?.trim() === currentUserId?.trim(),
      normalizedMatch: String(interview.userId || '').toLowerCase().trim() === String(currentUserId || '').toLowerCase().trim()
    }));
    
    // 4. Find potential matches for current user
    const potentialMatches = userIdAnalysis.filter(analysis => 
      analysis.exactMatch || analysis.trimmedMatch || analysis.normalizedMatch
    );
    
    // 5. Get user's interviews using the standard query
    const userInterviewsSnapshot = await db
      .collection('interviews')
      .where('userId', '==', currentUserId)
      .orderBy('createdAt', 'desc')
      .get();
      
    const userInterviews: InterviewData[] = userInterviewsSnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    
    // 6. Character-level analysis of user IDs
    const userIdStats = {
      currentUserId: {
        value: currentUserId,
        length: currentUserId.length,
        charCodes: Array.from(currentUserId).map(c => c.charCodeAt(0)),
        hasWhitespace: /\s/.test(currentUserId),
        hasSpecialChars: /[^a-zA-Z0-9]/.test(currentUserId)
      },
      uniqueUserIds: [...new Set(allInterviews.map(i => i.userId))].map(uid => ({
        value: uid || 'undefined',
        length: uid?.length || 0,
        type: typeof uid,
        isCurrentUser: uid === currentUserId
      }))
    };
    
    // 7. Recent interviews (last 10)
    const recentInterviews = allInterviews.slice(0, 10).map(interview => ({
      id: interview.id,
      userId: interview.userId || 'undefined',
      role: interview.role || 'Unknown',
      createdAt: interview.createdAt || 'Unknown',
      userIdMatch: interview.userId === currentUserId
    }));
    
    return Response.json({
      success: true,
      debug: {
        timestamp: new Date().toISOString(),
        currentUser: {
          id: currentUserId,
          length: currentUserId.length,
          email: user.email
        },
        statistics: {
          totalInterviews: allInterviews.length,
          userInterviews: userInterviews.length,
          potentialMatches: potentialMatches.length
        },
        userIdAnalysis: userIdStats,
        potentialMatches,
        recentInterviews,
        userInterviews: userInterviews.map(i => ({
          id: i.id,
          role: i.role || 'Unknown',
          userId: i.userId || 'undefined',
          createdAt: i.createdAt || 'Unknown'
        }))
      }
    });
    
  } catch (error) {
    console.error('Comprehensive debug error:', error);
    return Response.json({
      success: false,
      error: error instanceof Error ? error.message : 'Unknown error',
      debug: { step: 'error', details: String(error) }
    }, { status: 500 });
  }
}
