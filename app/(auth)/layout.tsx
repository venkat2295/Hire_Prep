import { isAuthenticated } from '@/lib/actions/auth.action';
import { redirect } from 'next/navigation';
import React, { ReactNode } from 'react';

const AuthLayout = async ({ children }: { children: ReactNode }) => {
  let authenticated = false;
  
  try {
    authenticated = await isAuthenticated();
  } catch (error) {
    console.log("Authentication error handled, proceeding to auth pages");
    authenticated = false;
  }
  
  if (authenticated) {
    redirect('/');
  }

  return (
    <div className="auth-layout">
      {children}
    </div>
  );
}

export default AuthLayout;
