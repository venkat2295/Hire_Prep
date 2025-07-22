'use server';

import { auth, db } from "@/firebase/admin";
import { CollectionReference, DocumentData } from "firebase-admin/firestore";
import { cookies } from "next/headers";

const ONE_WEEK = 60 * 60 * 24 * 7 * 1000; 

export async function signUp(params: SignUpParams) {
   const { uid, name, email } = params;
   
   try {
      const userRecord = await db.collection('users').doc(uid).get();
      
      if (userRecord.exists) {
         return {
            success: false,
            message: "User already exists"
         };
      }
      
      await db.collection('users').doc(uid).set({
         name,
         email,
         createdAt: new Date().toISOString(),
      });
      
      return {
         success: true,
         message: "User created successfully"
      };
      
   } catch (error: unknown) {
      console.error("Error signing up user:", error);
      
      const e = error as { code?: string };
      
      if (e.code === 'auth/email-already-in-use') {
         return {
            success: false,
            message: "Email already in use. Please try a different email."
         };
      }
      
      return {
         success: false,
         message: "An error occurred during sign up. Please try again."
      };
   }
}
export async function signIn(params: SignInParams) {
   const { email, idToken } = params;
   try{
       const userRecord = await auth.getUserByEmail(email);
       if (!userRecord) {
          return {
             success: false,
             message: "User not found"
          };
       }
       
       const result = await setSessionCookie(idToken);
       if (!result.success) {
          return result;
       }
       
       return {
          success: true,
          message: "Sign in successful"
       };
       
   }catch(e){
      console.log(e);
      return {
         success: false,
         message: "An error occurred during sign in. Please try again."
      };
   }
}

export async function setSessionCookie(idToken: string) {
   try {
      const cookieStore = await cookies();
      
      // Verify the ID token first
      const decodedToken = await auth.verifyIdToken(idToken);
      
      const sessionCookie = await auth.createSessionCookie(idToken, {
          expiresIn: ONE_WEEK
      }); 
      
      cookieStore.set(
         "session", 
         sessionCookie,
         {
            maxAge: ONE_WEEK / 1000, // maxAge is in seconds, not milliseconds
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            path: '/',
            sameSite: 'lax',
         }
      );
      
      return {
         success: true,
         message: "Session cookie set successfully"
      };
      
   } catch (error: any) {
      console.error("Error setting session cookie:", {
         error: error?.message,
         code: error?.code
      });
      return {
         success: false,
         message: `Failed to set session cookie: ${error?.message || 'Unknown error'}`
      };
   }
}

export async function getCurrentUser(): Promise<User | null> {
   try {
      const cookieStore = await cookies();
      const sessionCookie = cookieStore.get("session");
      
      if (!sessionCookie?.value) {
         return null;
      }
      
      // Basic validation - session cookie should be a long JWT string
      if (sessionCookie.value.length < 100 || !sessionCookie.value.includes('.')) {
         console.log("Invalid session cookie format detected");
         return null; // Don't try to clear cookies here
      }
      
      // Verify the session cookie
      const decodedClaims = await auth.verifySessionCookie(
         sessionCookie.value, 
         true // checkRevoked
      );
      
      // Get user data from Firestore
      const userRecord = await db
         .collection('users')
         .doc(decodedClaims.uid)
         .get();
         
      if (!userRecord.exists) {
         return null;
      }
      
      const userData = userRecord.data();
      if (!userData) {
         return null;
      }
      
      return {
         id: userRecord.id,
         uid: decodedClaims.uid,
         email: decodedClaims.email || userData.email,
         name: userData.name,
         createdAt: userData.createdAt,
         ...userData
      } as User;
      
   } catch (error: any) {
      console.log("Session cookie verification failed - corrupted session detected");
      // DON'T try to clear cookies here - it will cause the error
      return null;
   }
}

export async function isAuthenticated(): Promise<boolean> {
   try {
      const user = await getCurrentUser();
      return !!user;
   } catch (error) {
      return false;
   }
}

// Keep this as a separate server action for manual cleanup
export async function clearCorruptedSession() {
   'use server';
   
   try {
      const cookieStore = await cookies();
      cookieStore.delete("session");
      
      return {
         success: true,
         message: "Corrupted session cleared"
      };
   } catch (error) {
      console.error("Error clearing corrupted session:", error);
      return {
         success: false,
         message: "Failed to clear session"
      };
   }
}

// Add a function to clear all authentication state
export async function clearSession() {
   try {
      const cookieStore = await cookies();
      cookieStore.delete("session");
      
      return {
         success: true,
         message: "Session cleared successfully"
      };
   } catch (error) {
      console.error("Error clearing session:", error);
      return {
         success: false,
         message: "Failed to clear session"
      };
   }
}

// Add a signOut function to clear the session
export async function signOut() {
   try {
      const cookieStore = await cookies();
      cookieStore.delete("session");
      
      return {
         success: true,
         message: "Signed out successfully"
      };
   } catch (error) {
      console.error("Error signing out:", error);
      return {
         success: false,
         message: "Error occurred during sign out"
      };
   }
}