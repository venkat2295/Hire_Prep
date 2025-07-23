import { google } from "@ai-sdk/google";
import { generateText } from "ai"; // Add this import
import { getRandomInterviewCover } from "@/lib/utils";
import { db } from "@/firebase/admin";

export async function GET(){
    return Response.json({_success: true, data:'THANK YOU'},{status:200});
}

export async function POST(request: Request){
    try {
        const body = await request.json();
        console.log('API received request body:', body);
        
        const {type, role, level, techstack, amount, userid } = body;
        
        console.log('Extracted parameters:', {
            type, role, level, techstack, amount, userid
        });
        
        // Validate userid - reject if it's a default/invalid value
        if (!userid || userid === 'user' || userid.trim() === '' || userid.length < 20) {
            console.error('CRITICAL: Invalid or missing userid received:', {
                userid,
                length: userid?.length,
                type: typeof userid
            });
            return Response.json({ 
                success: false, 
                error: `Invalid user ID: "${userid}". Please ensure you are properly logged in with a valid Firebase account.`
            }, { status: 400 });
        }
        
        // Additional Firebase UID format validation
        if (!/^[a-zA-Z0-9]+$/.test(userid)) {
            console.error('CRITICAL: User ID has invalid format:', userid);
            return Response.json({ 
                success: false, 
                error: 'Invalid user ID format. Please log out and log back in.'
            }, { status: 400 });
        }

        // Check if required environment variables are present
        if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
            console.error('GOOGLE_GENERATIVE_AI_API_KEY not found');
            return Response.json({ 
                success: false, 
                error: 'Google AI API key not configured'
            }, { status: 500 });
        }

        if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_CLIENT_EMAIL || !process.env.FIREBASE_PRIVATE_KEY) {
            console.error('Firebase environment variables not found');
            return Response.json({ 
                success: false, 
                error: 'Firebase not configured properly'
            }, { status: 500 });
        }

        const { text: questions } = await generateText({
            model: google("gemini-2.0-flash-exp"),
            prompt: `Prepare questions for a job interview.
                The job role is ${role}.
                The job experience level is ${level}.
                The tech stack used in the job is: ${techstack}.
                The focus between behavioural and technical questions should lean towards: ${type}.
                The amount of questions required is: ${amount}.
                Please return only the questions, without any additional text.
                The questions are going to be read by a voice assistant so do not use "/" or "*" or any other special characters which might break the voice assistant.
                Return the questions formatted like this:
                ["Question 1", "Question 2", "Question 3"]
                
                Thank you! <3
            `,
        });

        const interview = {
            role: role || 'Software Developer',
            type: type || 'mixed', 
            level: level || 'mid-level',
            techstack: techstack ? techstack.split(",").map((t: string) => t.trim()) : ['JavaScript', 'React'],
            questions: JSON.parse(questions),
            userId: userid,
            finalized: true,
            coverImage: getRandomInterviewCover(),
            createdAt: new Date().toISOString(),
        };

        console.log('Creating interview object:', interview);

        const docRef = await db.collection("interviews").add(interview);
        
        console.log('Interview saved successfully to Firebase with ID:', docRef.id);

        return Response.json({ 
            success: true, 
            interviewId: docRef.id 
        }, { status: 200 });
    } catch (error) {
        console.error("Error generating interview:", error);
        return Response.json({ 
            success: false, 
            error: error instanceof Error ? error.message : 'Unknown error'
        }, { status: 500 });
    }
}