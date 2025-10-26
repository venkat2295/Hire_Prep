"use server";

import { auth, db } from "@/firebase/admin";
import { cookies } from "next/headers";

// Session duration (1 week)
const SESSION_DURATION = 60 * 60 * 24 * 7;

// Set session cookie
export async function setSessionCookie(idToken: string) {
  const cookieStore = await cookies();

  // Create session cookie
  const sessionCookie = await auth.createSessionCookie(idToken, {
    expiresIn: SESSION_DURATION * 1000, // milliseconds
  });

  // Set cookie in the browser
  cookieStore.set("session", sessionCookie, {
    maxAge: SESSION_DURATION,
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    sameSite: "lax",
  });
}

export async function signUp(params: SignUpParams) {
  const { uid, name, email } = params;

  try {
    // Try to save user to Firestore, but handle API errors gracefully
    try {
      // check if user exists in db
      const userRecord = await db.collection("users").doc(uid).get();
      if (userRecord.exists)
        return {
          success: false,
          message: "User already exists. Please sign in.",
        };

      // save user to db
      await db.collection("users").doc(uid).set({
        name,
        email,
        // profileURL,
        // resumeURL,
      });
    } catch (firestoreError) {
      console.log(
        "Firestore API not available, user will be created on first sign-in:",
        firestoreError
      );
      // Continue with success - user will be created when they sign in
    }

    return {
      success: true,
      message: "Account created successfully. Please sign in.",
    };
  } catch (error: unknown) {
    console.error("Error creating user:", error);

    // Handle Firebase specific errors
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "auth/email-already-exists"
    ) {
      return {
        success: false,
        message: "This email is already in use",
      };
    }

    return {
      success: false,
      message: "Failed to create account. Please try again.",
    };
  }
}

export async function signIn(params: SignInParams) {
  const { email, idToken } = params;

  try {
    const userRecord = await auth.getUserByEmail(email);
    if (!userRecord)
      return {
        success: false,
        message: "User does not exist. Create an account.",
      };

    await setSessionCookie(idToken);

    return {
      success: true,
      message: "Signed in successfully.",
    };
  } catch (error: unknown) {
    console.log("Sign in error:", error);

    return {
      success: false,
      message: "Failed to log into account. Please try again.",
    };
  }
}

// Sign out user by clearing the session cookie
export async function signOut() {
  const cookieStore = await cookies();

  cookieStore.delete("session");
}

// Get current user from session cookie
export async function getCurrentUser(): Promise<User | null> {
  const cookieStore = await cookies();

  const sessionCookie = cookieStore.get("session")?.value;
  if (!sessionCookie) return null;

  try {
    const decodedClaims = await auth.verifySessionCookie(sessionCookie, true);

    // Try to get user info from db, but handle Firestore API errors gracefully
    try {
      const userRecord = await db
        .collection("users")
        .doc(decodedClaims.uid)
        .get();

      if (!userRecord.exists) {
        // User exists in Firebase Auth but not in Firestore, create basic user
        const userData = {
          id: decodedClaims.uid,
          email: decodedClaims.email || "",
          name: decodedClaims.name || "User",
        };

        try {
          // Try to create the user record in Firestore
          await db.collection("users").doc(decodedClaims.uid).set({
            name: userData.name,
            email: userData.email,
          });
        } catch (createError) {
          console.log("Could not create user in Firestore:", createError);
        }

        return userData as User;
      }

      return {
        ...userRecord.data(),
        id: userRecord.id,
      } as User;
    } catch (firestoreError: unknown) {
      console.log(
        "Firestore API error, using Firebase Auth data:",
        firestoreError
      );

      // If Firestore is not available, use Firebase Auth claims
      return {
        id: decodedClaims.uid,
        email: decodedClaims.email || "",
        name: decodedClaims.name || "User",
      } as User;
    }
  } catch (error: unknown) {
    console.log("Session verification error:", error);

    // Check if it's an audience mismatch error (old project cookies)
    const errorMessage = error instanceof Error ? error.message : String(error);
    if (
      errorMessage.includes('incorrect "aud" (audience) claim') ||
      errorMessage.includes("prepwise-ec3a1")
    ) {
      console.log("Detected old project session cookie, clearing...");
    }

    // Invalid or expired session - clear it
    const cookieStore = await cookies();
    cookieStore.delete("session");
    return null;
  }
}

// Check if user is authenticated
export async function isAuthenticated() {
  const user = await getCurrentUser();
  return !!user;
}
